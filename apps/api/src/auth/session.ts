import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";

/**
 * Dashboard session: after a user signs in (see users.ts), a JSON Web Token
 * whose subject is the user's id.
 *
 * The token travels in an httpOnly cookie rather than an Authorization header.
 * Two things the dashboard uses cannot send headers: the live event stream
 * (EventSource) and the email preview opened in a new tab. A cookie covers
 * both, and page scripts cannot read it.
 */
const COOKIE = "reviews_token";
const MAX_AGE_SECONDS = 7 * 24 * 60 * 60;
const ALGORITHM = "HS256";
// Tokens from the earlier single-password login carry no audience, so they stop working.
const AUDIENCE = "dashboard-user";

function cookieOptions() {
  return { httpOnly: true, sameSite: "lax" as const, secure: config.production, path: "/" };
}

export function startSession(res: Response, userId: string): void {
  const token = jwt.sign({}, config.jwtSecret, {
    algorithm: ALGORITHM,
    audience: AUDIENCE,
    subject: userId,
    expiresIn: MAX_AGE_SECONDS,
  });
  res.cookie(COOKIE, token, { ...cookieOptions(), maxAge: MAX_AGE_SECONDS * 1000 });
}

export function endSession(res: Response): void {
  res.clearCookie(COOKIE, cookieOptions());
}

function readCookie(req: Request): string | undefined {
  return (req.headers.cookie ?? "")
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1);
}

/** True when the request carries a token we signed that has not expired. */
export function hasSession(req: Request): boolean {
  const token = readCookie(req);
  if (!token) return false;
  try {
    // Pinning the algorithm stops a token that names a different one from being accepted.
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: [ALGORITHM], audience: AUDIENCE });
    return typeof payload === "object" && typeof payload.sub === "string";
  } catch {
    return false;
  }
}

/** Middleware for the dashboard API: 401 unless the request has a valid token. */
export function requireSession(req: Request, res: Response, next: NextFunction): void {
  if (hasSession(req)) next();
  else res.status(401).json({ error: "Sign in first." });
}
