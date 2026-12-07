import type { Via } from "./types";

/**
 * Classifies who fetched a request, from what the request itself shows.
 * Kept in one small function because the rules come from observed logs and
 * are expected to change as more clients are tested.
 */
export function classifyVia(userAgent: string, _ip: string): Via {
  if (!userAgent) return "unknown";
  // Gmail's image proxy names itself: "... (via ggpht.com GoogleImageProxy)".
  if (/GoogleImageProxy/i.test(userAgent)) return "google_proxy";
  // Provisional: Apple Mail Privacy Protection is widely reported to send the bare
  // user agent "Mozilla/5.0". To be confirmed against our own logs in version 2.
  if (userAgent.trim() === "Mozilla/5.0") return "apple_proxy";
  return "direct";
}
