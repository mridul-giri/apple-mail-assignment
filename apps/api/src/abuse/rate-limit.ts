import type { NextFunction, Request, Response } from "express";

/**
 * Flood protection for the public endpoints: at most LIMITS.perSend requests a
 * minute for one send, and LIMITS.perIp a minute from one address.
 *
 * The address limit is loose on purpose. Apple's and Google's image proxies
 * send many shoppers' requests from the same few addresses, so a tight limit
 * would drop real ratings. The send limit is the one that bites: one shopper
 * rating one email makes a handful of requests, never a hundred.
 *
 * A request over the limit gets 429 and is not stored, so a flood cannot fill
 * the raw event table; the first one over in each minute is logged. Counters
 * live in memory, which is correct for one API instance (several instances
 * would share them in Redis).
 */
export const LIMITS = { perSend: 120, perIp: 600 };
const WINDOW_MS = 60_000;

const counts = new Map<string, { windowStart: number; count: number }>();

function overLimit(key: string, limit: number, now: number): boolean {
  const entry = counts.get(key);
  if (!entry || now - entry.windowStart >= WINDOW_MS) {
    counts.set(key, { windowStart: now, count: 1 });
    return false;
  }
  entry.count++;
  if (entry.count === limit + 1) {
    console.log(JSON.stringify({ msg: "rate_limited", key, limit, windowMs: WINDOW_MS }));
  }
  return entry.count > limit;
}

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of counts) {
    if (now - entry.windowStart >= WINDOW_MS) counts.delete(key);
  }
}, WINDOW_MS).unref();

/** For routes whose first parameter is a token ("sendId.kind.value.signature"). */
export function rateLimit(req: Request, res: Response, next: NextFunction): void {
  const now = Date.now();
  const sendId = Object.values(req.params)[0]?.toString().split(".")[0]?.slice(0, 32) ?? "";
  // Both counters are advanced even when the first is already over.
  const ipOver = overLimit(`ip:${req.ip ?? ""}`, LIMITS.perIp, now);
  const sendOver = overLimit(`send:${sendId}`, LIMITS.perSend, now);
  if (ipOver || sendOver) {
    res.status(429).set({ "Retry-After": "60", "Cache-Control": "no-store" }).end();
    return;
  }
  next();
}
