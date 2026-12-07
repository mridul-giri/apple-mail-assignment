import express, { type NextFunction, type Request, type Response } from "express";
import { requireSession } from "./auth/session";
import { config } from "./config";
import { authRouter } from "./routes/auth";
import { beaconRouter } from "./routes/beacon";
import { healthRouter } from "./routes/health";
import { ratingPageRouter } from "./routes/rating-page";
import { sendsRouter } from "./routes/sends";
import { streamRouter } from "./routes/stream";

/** Builds the Express app without listening, so tests can mount it directly. */
export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  // No ETags: a beacon must never be answered with "304 Not Modified".
  app.set("etag", false);
  app.set("trust proxy", config.trustProxy);

  // Public: reached by mail clients, image proxies and shoppers.
  app.use(beaconRouter);
  app.use(ratingPageRouter);

  // Dashboard API. Everything after requireSession needs the password cookie.
  app.use("/api", healthRouter, authRouter);
  app.use("/api", requireSession, sendsRouter, streamRouter);

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: "Not found." });
  });
  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error("request failed", error);
    if (!res.headersSent) res.status(500).json({ error: "Something went wrong." });
  });
  return app;
}
