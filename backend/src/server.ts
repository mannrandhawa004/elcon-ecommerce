import { createApp } from "./app.js";
import {
  env,
  connectDatabase,
  disconnectDatabase,
  connectRedis,
  disconnectRedis,
} from "./config/index.js";

async function bootstrap(): Promise<void> {
  // Connect infrastructure before accepting requests.
  await connectDatabase();
  await connectRedis();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`[server] listening on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal: string) => {
    console.log(`[server] ${signal} received, shutting down...`);

    server.close(async () => {
      try {
        await disconnectRedis();
        await disconnectDatabase();
        console.log("[server] shutdown complete");
        process.exit(0);
      } catch (err) {
        console.error("[server] error during shutdown", err);
        process.exit(1);
      }
    });

    setTimeout(() => {
      console.error("[server] forced shutdown after timeout");
      process.exit(1);
    }, 10_000).unref();
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));

  process.on("unhandledRejection", (reason) => {
    console.error("[process] unhandled rejection:", reason);
  });
  process.on("uncaughtException", (err) => {
    console.error("[process] uncaught exception:", err);
    process.exit(1);
  });
}

bootstrap().catch((err) => {
  console.error("[server] failed to start:", err);
  process.exit(1);
});
