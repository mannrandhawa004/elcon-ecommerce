import { Redis } from "ioredis";
import { env } from "./env.js";
import chalk from "chalk";

/**
 * Redis client (singleton) — OPTIONAL infrastructure for caching.
 *
 * Design: Redis is a performance optimization, not a hard dependency.
 * - If Redis is down at startup, the server still boots and uses MySQL.
 * - ioredis keeps retrying in the background and reconnects automatically.
 * - Cache helpers (src/shared/lib/cache.ts) no-op when Redis is unavailable.
 */
export const redis = new Redis({
  host: env.redis.host,
  port: env.redis.port,
  ...(env.redis.password ? { password: env.redis.password } : {}),
  lazyConnect: true,
  // Fail fast instead of queuing commands indefinitely while Redis is down.
  enableOfflineQueue: false,
  maxRetriesPerRequest: 1,
  retryStrategy: (times) => Math.min(times * 500, 5000),
});

let connectedLogged = false;

redis.on("ready", () => {
  console.log(chalk.magenta(`[redis] connected (${env.redis.host}:${env.redis.port})`));
  connectedLogged = true;
});


redis.on("error", (err: Error) => {
  if (connectedLogged) {
    console.warn(
      chalk.yellow(`[redis] lost connection (${err.message}) - continuing without cache, will reconnect`),
    );
    connectedLogged = false;
  }
});

redis.on("close", () => {
  // ioredis handles reconnection; no need to treat this as fatal.
});

export function isRedisReady(): boolean {
  return redis.status === "ready";
}

/**
 * Attempt to connect, but NEVER crash the server if Redis is unavailable.
 */
export async function connectRedis(): Promise<void> {
 
  if (redis.status !== "wait") return;

  try {
    await redis.connect();
    await redis.ping();
  } catch {
    console.warn(
      chalk.yellow(
        `[redis] not reachable at ${env.redis.host}:${env.redis.port} - starting without cache (will reconnect automatically)`,
      ),
    );
  }
}

export async function disconnectRedis(): Promise<void> {
  try {
    if (redis.status === "wait" || redis.status === "end") return;
    await redis.quit();
  } catch {
    redis.disconnect();
  }
  console.log(chalk.magenta("[redis] disconnected"));
}
