import type { NextFunction, Request, Response } from "express";
import { ForbiddenError, UnauthorizedError } from "../shared/errors/index.js";

/**
 * Role/permission guard. Use AFTER authenticate().
 *
 * Example: router.delete("/:id", authenticate, authorize("admin"), handler)
 */
export function authorize(...allowedRoles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const user = req.user;
    if (!user) return next(new UnauthorizedError());

    // User passes if ANY of their roles matches one of the allowed roles.
    if (!user.roles.some((role) => allowedRoles.includes(role))) {
      return next(new ForbiddenError("You do not have permission to perform this action"));
    }

    next();
  };
}
