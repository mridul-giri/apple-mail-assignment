import express, { type NextFunction, type Request, type Response } from "express";
import { requireSession } from "./auth/session";
import { config } from "./config";
import { ampRouter } from "./routes/amp";
import { authRouter } from "./routes/auth";
import { beaconRouter } from "./routes/beacon";
import { healthRouter } from "./routes/health";
import { ratingPageRouter } from "./routes/rating-page";
import { sendsRouter } from "./routes/sends";
import { streamRouter } from "./routes/stream";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  // No ETags: a beacon must never be answered with "304 Not Modified".
  app.set("etag", false);
  app.set("trust proxy", config.trustProxy);

  app.use(beaconRouter);
  app.use(ratingPageRouter);
  app.use(ampRouter);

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
