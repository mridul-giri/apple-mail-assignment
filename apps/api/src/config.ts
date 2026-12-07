import { z } from "zod";

/** Every environment variable the API reads, validated once at startup. */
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
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  NODE_ENV: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  const problems = parsed.error.issues.map((issue) => `  ${issue.path.join(".")}: ${issue.message}`);
  throw new Error(`Invalid environment variables:\n${problems.join("\n")}`);
}
const env = parsed.data;

export const config = {
  port: env.API_PORT ?? env.PORT ?? 3001,
  databaseUrl: env.DATABASE_URL,
  /** Public base URL of this API; beacon and rating-page links in emails start with it. */
  publicApiUrl: env.PUBLIC_API_URL.replace(/\/+$/, ""),
  tokenSecret: env.TOKEN_SECRET,
  /** Signs the dashboard's JSON Web Token. */
  jwtSecret: env.JWT_SECRET,
  /** The seed user. Only its bcrypt hash is stored in the database. */
  seedUser: { email: env.SEED_USER_EMAIL, password: env.SEED_USER_PASSWORD },
  /** Without a key, sends are created but no email leaves; the preview still works. */
  resendApiKey: env.RESEND_API_KEY || null,
  mailFrom: env.MAIL_FROM || "Reviews <onboarding@resend.dev>",
  /** Number of reverse proxies in front of the API, so req.ip is the real client. */
  trustProxy: env.TRUST_PROXY,
  production: env.NODE_ENV === "production",
};
