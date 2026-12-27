import type { Request, Response } from "express";

/** Catch-all for unknown routes. Register after all real routes. */
export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    message: "Route not found",
    code: "ROUTE_NOT_FOUND",
  });
}
