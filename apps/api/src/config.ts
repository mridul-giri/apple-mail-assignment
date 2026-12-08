import { z } from "zod";

const envSchema = z.object({
  API_PORT: z.coerce.number().int().positive().optional(),
  // Hosting platforms set PORT; API_PORT wins when both are present.
  PORT: z.coerce.number().int().positive().optional(),
  DATABASE_URL: z.string().min(1),
  PUBLIC_API_URL: z.url(),
  TOKEN_SECRET: z.string().min(16, "use a long random value"),
  JWT_SECRET: z.string().min(16, "use a long random value"),
  // The dashboard user created (or updated) at every start. bcrypt reads at most 72 bytes.
  SEED_USER_EMAIL: z.string().trim().toLowerCase().pipe(z.email()),
  SEED_USER_PASSWORD: z.string().min(8, "use at least 8 characters").max(72),
  RESEND_API_KEY: z.string().optional(),
  MAIL_FROM: z.string().optional(),
  MAIL_AMP: z.enum(["true", "false"]).default("false"),
  SENDGRID_API_KEY: z.string().optional(),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  NODE_ENV: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  const problems = parsed.error.issues.map((issue) => `  ${issue.path.join(".")}: ${issue.message}`);
  throw new Error(`Invalid environment variables:\n${problems.join("\n")}`);
}
const env = parsed.data;
const mailFrom = env.MAIL_FROM || "Reviews <onboarding@resend.dev>";

export const config = {
  port: env.API_PORT ?? env.PORT ?? 3001,
  databaseUrl: env.DATABASE_URL,
  publicApiUrl: env.PUBLIC_API_URL.replace(/\/+$/, ""),
  tokenSecret: env.TOKEN_SECRET,
  jwtSecret: env.JWT_SECRET,
  seedUser: { email: env.SEED_USER_EMAIL, password: env.SEED_USER_PASSWORD },
  /** Without a key, sends are created but no email leaves; the preview still works. */
  resendApiKey: env.RESEND_API_KEY || null,
  mailFrom,
  /** The bare address inside MAIL_FROM, lower case. AMP form requests must name it. */
  mailFromAddress: (/<([^>]+)>/.exec(mailFrom)?.[1] ?? mailFrom).trim().toLowerCase(),
  sendgridApiKey: env.SENDGRID_API_KEY || null,
  /** Adds the AMP version to review emails and sends those through SendGrid, which can carry it. */
  mailAmp: env.MAIL_AMP === "true" && Boolean(env.SENDGRID_API_KEY),
  /** Number of reverse proxies in front of the API, so req.ip is the real client. */
  trustProxy: env.TRUST_PROXY,
  production: env.NODE_ENV === "production",
};
