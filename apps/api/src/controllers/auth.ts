import type { Request, Response } from "express";
import { endSession, hasSession, startSession } from "../auth/session";
import { verifyLogin } from "../auth/users";
import { loginSchema } from "../schemas";

/** GET /api/session: tells the dashboard whether its cookie holds a valid token. */
export function getSession(req: Request, res: Response): void {
  res.json({ signedIn: hasSession(req) });
}

/** POST /api/login: exchanges an email and password for a session cookie. */
export async function login(req: Request, res: Response): Promise<void> {
  const input = loginSchema.safeParse(req.body);
  const userId = input.success ? await verifyLogin(input.data.email, input.data.password) : null;
  if (!userId) {
    // One message for every failure, so it never says which part was wrong.
    res.status(401).json({ error: "Wrong email or password." });
    return;
  }
  startSession(res, userId);
  res.json({ signedIn: true });
}

/** POST /api/logout: clears the session cookie. */
export function logout(_req: Request, res: Response): void {
  endSession(res);
  res.json({ signedIn: false });
}
