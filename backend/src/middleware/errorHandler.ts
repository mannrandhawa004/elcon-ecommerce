import type { NextFunction, Request, Response } from "express";

interface AppErrorLike extends Error {
  statusCode?: number;
}

export function errorHandler(
  err: AppErrorLike,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  console.error("[error]", err);

  const statusCode = err.statusCode ?? 500;
  const message = statusCode >= 500 ? "Internal server error" : err.message;

  res.status(statusCode).json({
    success: false,
    message,
  });
}
