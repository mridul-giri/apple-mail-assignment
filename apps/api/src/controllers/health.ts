import type { Request, Response } from "express";
import { SERVICE_NAME } from "@repo/core";
import { prisma } from "@repo/db";

/**
 * GET /api/health: an ordinary public route, not middleware.
 *
 * Hosting platforms call it to decide whether the instance is alive, and it is
 * the quickest manual check after a deploy. It runs a real query, so "ok"
 * means the API can reach the database and therefore store events.
 */
export async function checkHealth(_req: Request, res: Response): Promise<void> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ service: SERVICE_NAME, status: "ok", database: "up" });
  } catch (error) {
    console.error("health check failed", error);
    res.status(503).json({ service: SERVICE_NAME, status: "error", database: "down" });
  }
}
