import type { CorsOptions } from "cors";
import { env } from "./env";

/**
 * CORS config kept in its own file so it's easy to audit and test.
 * In production, prefer an explicit allowlist over "*".
 */
export const corsOptions: CorsOptions = {
  origin: env.CORS_ORIGIN.split(",").map((s) => s.trim()),
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};
