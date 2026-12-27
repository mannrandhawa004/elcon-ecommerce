import { env } from "./env";

/**
 * Redis client (singleton).
 *
 * Used for: caching, rate-limit stores, sessions/tokens blacklist, and queues.
 * Keep it separate from database.ts so concerns stay isolated.
 */

// Example (ioredis):
// import Redis from "ioredis";
// export const redis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });

export const redis = {
  url: env.REDIS_URL,
} as unknown; // TODO: replace with real Redis client
