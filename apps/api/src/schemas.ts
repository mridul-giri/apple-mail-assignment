import { z } from "zod";
import { MAX_STARS, SEND_TEMPLATES, TAGS } from "@repo/core";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  // bcrypt reads at most 72 bytes; a cap also keeps hashing cost bounded.
  password: z.string().min(1).max(72),
});

export const createSendSchema = z.object({
  email: z.string().trim().max(254).pipe(z.email("Enter a valid email address.")),
  productId: z.string().min(1, "Pick a product."),
  template: z.enum(SEND_TEMPLATES).default("review"),
  note: z
    .string()
    .trim()
    .max(200, "Keep the note under 200 characters.")
    .optional()
    .transform((note) => note || null),
});

export const ratingFormSchema = z.object({
  stars: z.coerce.number().int().min(1).max(MAX_STARS),
  tags: z
    .preprocess(
      // A single checkbox arrives as a string, several as an array, none as undefined.
      (value) => (value === undefined ? [] : [value].flat()),
      z.array(z.coerce.number().int().min(0).max(TAGS.length - 1)),
    ),
});

/** The AMP version's form: the rating plus an optional written part. */
export const ampFormSchema = ratingFormSchema.extend({
  comment: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((comment) => comment || null),
});

/** AMP for Email, CORS version 1: the sender's address arrives as a query parameter. */
export const ampQuerySchema = z.object({ __amp_source_origin: z.string().max(254) });

/** Which version of a send's email the dashboard preview shows (D90). */
export const EMAIL_VERSIONS = ["interactive", "amp", "fallback"] as const;
export const emailPreviewQuerySchema = z.object({ version: z.enum(EMAIL_VERSIONS).default("interactive") });

export const firstIssue = (error: z.ZodError) => error.issues[0]?.message ?? "Invalid request.";
