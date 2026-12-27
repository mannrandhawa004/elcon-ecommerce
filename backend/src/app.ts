import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { corsOptions } from "./config/cors";
import { env } from "./config/env";
import { apiRouter } from "./routes";
import { errorHandler } from "./middleware/errorHandler";
import { notFoundHandler } from "./middleware/notFound";

/**
 * Express app composition.
 *
 * WHY keep this separate from server.ts:
 * - app.ts builds the app (middleware + routes) -> easy to test with supertest.
 * - server.ts handles listening, DB connections, graceful shutdown.
 */
export function createApp() {
  const app = express();

  // Security & parsing
  app.use(helmet());
  app.use(cors(corsOptions));
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));

  // Request logging (use a structured logger in prod; morgan is fine for dev)
  if (env.NODE_ENV !== "test") {
    app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));
  }

  // API routes (versioned)
  app.use("/api/v1", apiRouter);

  // 404 + global error handler (order matters)
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
