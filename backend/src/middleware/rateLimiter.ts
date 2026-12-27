/**
 * Rate limiter middleware.
 *
 * PRODUCTION: use a shared store (Redis) so limits work across multiple instances.
 * Example packages: express-rate-limit + rate-limit-redis.
 *
 * export const apiRateLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100, standardHeaders: true, legacyHeaders: false });
 */
export {};
