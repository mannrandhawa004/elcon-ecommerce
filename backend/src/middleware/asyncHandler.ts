import type { NextFunction, Request, Response, RequestHandler } from "express";

/**
 * Wraps an async route handler so rejected promises flow to next(err).
 *
 * WHY: Without this, an unhandled rejection inside an async handler can crash
 * the process or leave the request hanging. This keeps error handling centralized.
 */
export const asyncHandler =
  (fn: RequestHandler) =>
  (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
