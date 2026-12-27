import { env } from "../../config/env.js";

/**
 * Tiny logger wrapper.
 *
 * WHY: Wrap console (or pino/winston) behind a small interface so you can
 * swap implementations later without touching business code. In production
 * prefer a structured logger (pino) that emits JSON for log aggregators.
 */
type LogLevel = "debug" | "info" | "warn" | "error";

function log(level: LogLevel, message: string, meta?: unknown) {
  const timestamp = new Date().toISOString();
  const payload = { timestamp, level, message, ...(meta ? { meta } : {}) };

  if (env.nodeEnv === "production") {
    // Structured JSON logs are easy to ship to Datadog/ELK/CloudWatch.
    console[level](JSON.stringify(payload));
    return;
  }

  // Human-friendly logs in development.
  const prefix = `[${timestamp}] ${level.toUpperCase()}:`;
  if (meta !== undefined) console[level](prefix, message, meta);
  else console[level](prefix, message);
}

export const logger = {
  debug: (message: string, meta?: unknown) => log("debug", message, meta),
  info: (message: string, meta?: unknown) => log("info", message, meta),
  warn: (message: string, meta?: unknown) => log("warn", message, meta),
  error: (message: string, meta?: unknown) => log("error", message, meta),
};
