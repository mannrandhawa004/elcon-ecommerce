import { createApp } from "./app";
import { env, connectDatabase, disconnectDatabase } from "./config";
import { logger } from "./shared/lib/logger";

/**
 * Server entrypoint.
 *
 * RESPONSIBILITIES:
 * - Boot infrastructure (DB, Redis, queues) before accepting traffic.
 * - Start HTTP server.
 * - Handle graceful shutdown so in-flight requests finish and connections close.
 */
async function bootstrap() {
  await connectDatabase();
  // await connectRedis();
  // await startWorkers();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info(`Server listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = async (signal: string) => {
    logger.info(`${signal} received, shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      // await disconnectRedis();
      logger.info("Shutdown complete");
      process.exit(0);
    });

    // Force exit if graceful shutdown hangs.
    setTimeout(() => {
      logger.error("Forced shutdown after timeout");
      process.exit(1);
    }, 10_000).unref();
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));

  process.on("unhandledRejection", (reason) => {
    logger.error("Unhandled rejection", reason);
  });
  process.on("uncaughtException", (err) => {
    logger.error("Uncaught exception", err);
    process.exit(1);
  });
}

bootstrap().catch((err) => {
  logger.error("Failed to start server", err);
  process.exit(1);
});
