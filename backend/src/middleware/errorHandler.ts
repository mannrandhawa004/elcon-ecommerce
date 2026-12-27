import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../shared/errors";
import { logger } from "../shared/lib/logger";
import { env } from "../config/env";

/**
 * Global error handler (must be registered LAST in app.ts).
 *
 * RESPONSIBILITIES:
 * - Convert known errors into a safe, consistent JSON response.
 * - Hide internal details in production.
 * - Log unexpected errors so they can be investigated.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // Zod validation errors (if a schema throws instead of using validateRequest)
  if (err instanceof ZodError) {
    res.status(422).json({
      success: false,
      message: "Validation failed",
      code: "VALIDATION_ERROR",
      details: err.flatten().fieldErrors,
    });
    return;
  }

  if (err instanceof AppError) {
    if (!err.isOperational) {
      logger.error("Non-operational error", { message: err.message, stack: err.stack });
    }
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  // Unknown/unexpected error: don't leak internals to the client.
  logger.error("Unhandled error", err);
  res.status(500).json({
    success: false,
    message: env.NODE_ENV === "production" ? "Internal server error" : String(err),
    code: "INTERNAL_SERVER_ERROR",
  });
}
