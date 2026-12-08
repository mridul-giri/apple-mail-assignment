import type { Via } from "./types";

/**
 * Classifies who fetched a request, from what the request itself shows.
 * Kept in one small function because the rules come from observed logs and
 * are expected to change as more clients are tested.
 */
export function classifyVia(userAgent: string, _ip: string): Via {
  if (!userAgent) return "unknown";
  // Gmail's image proxy names itself: "... (via ggpht.com GoogleImageProxy)".
  // Gmail's servers send an AMP form for the shopper as "... (KHTML, like Gecko; Gmail Actions)".
  if (/GoogleImageProxy|Gmail Actions/i.test(userAgent)) return "google_proxy";
  // Apple Mail Privacy Protection sends exactly "Mozilla/5.0", from more than one
  // address range (104.28.37.x on macOS, 172.225.186.x on iOS in our logs).
  if (userAgent.trim() === "Mozilla/5.0") return "apple_proxy";
  return "direct";
}
