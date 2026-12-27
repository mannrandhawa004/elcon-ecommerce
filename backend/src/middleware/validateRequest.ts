import type { NextFunction, Request, Response } from "express";
import type { ZodSchema } from "zod";
import { ValidationError } from "../shared/errors/index.js";

/**
 * Validate req.body / req.query / req.params against a Zod schema.
 *
 * WHY: Validate at the edge (before business logic) so services can trust
 * their inputs. This keeps controllers/services clean and prevents bad data
 * from leaking into the system.
 */
export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(new ValidationError("Invalid request body", result.error.flatten().fieldErrors));
    }
    req.body = result.data as Request["body"];
    next();
  };
}

export function validateQuery<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      return next(new ValidationError("Invalid query params", result.error.flatten().fieldErrors));
    }
    req.query = result.data as Request["query"];
    next();
  };
}

export function validateParams<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      return next(new ValidationError("Invalid route params", result.error.flatten().fieldErrors));
    }
    req.params = result.data as Request["params"];
    next();
  };
}
