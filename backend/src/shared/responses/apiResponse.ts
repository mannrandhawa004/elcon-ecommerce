import type { Response } from "express";

/**
 * Standard API response shape.
 *
 * WHY: A consistent envelope makes frontend integration predictable and
 * simplifies logging/monitoring. Every success response looks the same.
 */
export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export function sendSuccess<T>(
  res: Response,
  options: {
    data: T;
    message?: string;
    statusCode?: number;
    meta?: ApiSuccess<T>["meta"];
  },
) {
  const { data, message = "OK", statusCode = 200, meta } = options;
  const body: ApiSuccess<T> = { success: true, message, data };
  if (meta) body.meta = meta;
  return res.status(statusCode).json(body);
}
