import type { CorsOptions } from "cors";
import { env } from "./env.js";

/**
 * CORS config kept in its own file so it's easy to audit and test.
 * In production, prefer an explicit allowlist over "*".
 */
export const corsOptions: CorsOptions = {
  origin: env.corsOrigin.split(",").map((s: string) => s.trim()),
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};
