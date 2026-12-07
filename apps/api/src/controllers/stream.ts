import type { Request, Response } from "express";
import { onChange } from "../events/bus";

/**
 * GET /api/stream: Server-Sent Events.
 *
 * Sends the id of each send that changed; the dashboard then refetches it.
 * A comment line every 20 seconds keeps proxies from closing the connection.
 */
export function streamChanges(req: Request, res: Response): void {
  res.status(200).set({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });
  res.flushHeaders();
  res.write("retry: 2000\n\n");

  const stopListening = onChange((sendId) => {
    res.write(`event: change\ndata: ${JSON.stringify({ sendId })}\n\n`);
  });
  const heartbeat = setInterval(() => res.write(": keep-alive\n\n"), 20_000);

  req.on("close", () => {
    clearInterval(heartbeat);
    stopListening();
  });
}
