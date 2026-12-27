import { isRedisReady, redis } from "../../config/redis.js";

/**
 * Cache helpers with graceful degradation.
 *
 * WHY: Caching should never take down an API. If Redis is unavailable,
 * these helpers silently skip the cache so the caller can fall back to MySQL.
 */
export async function cacheGet<T>(key: string): Promise<T | null> {
  if (!isRedisReady()) return null;

  try {
    const raw = await redis.get(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch (err) {
    console.warn("[cache] get failed, falling back to DB:", (err as Error).message);
    return null;
  }
}

export async function cacheSet(key: string, value: unknown, ttlSeconds = 60): Promise<void> {
  if (!isRedisReady()) return;

  try {
    await redis.set(key, JSON.stringify(value), "EX", ttlSeconds);
  } catch (err) {
    console.warn("[cache] set failed:", (err as Error).message);
  }
}

export async function cacheDel(key: string): Promise<void> {
  if (!isRedisReady()) return;

  try {
    await redis.del(key);
  } catch (err) {
    console.warn("[cache] del failed:", (err as Error).message);
  }
}
