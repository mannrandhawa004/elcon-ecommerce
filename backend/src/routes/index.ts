import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import { db } from "../config/index.js";
import { isRedisReady } from "../config/redis.js";

export const apiRouter = Router();

apiRouter.get("/health", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    // Database is required — a DB failure is a real error.
    const [rows] = await db.query("SELECT 1 AS ok");
    const dbRows = rows as Array<{ ok: number }>;
    const dbUp = dbRows[0]?.ok === 1;

    // Redis is optional (cache) — report status without failing the request.
    const redisUp = isRedisReady();

    res.status(dbUp ? 200 : 503).json({
      success: dbUp,
      message: dbUp
        ? redisUp
          ? "API is healthy"
          : "API is running (cache unavailable)"
        : "Database unavailable",
      data: {
        status: dbUp ? (redisUp ? "up" : "degraded") : "down",
        timestamp: new Date().toISOString(),
        services: {
          mysql: dbUp ? "up" : "down",
          redis: redisUp ? "up" : "down",
        },
      },
    });
  } catch (err) {
    next(err);
  }
});
