import type { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../shared/errors/index.js";

/**
 * Authentication middleware (JWT example).
 *
 * PRODUCTION NOTES:
 * - Verify signature and expiry.
 * - Check token type (access vs refresh).
 * - Optionally check a token blacklist in Redis for logout/revocation.
 * - Attach the minimal user identity to req.user (see types/express.d.ts).
 */
export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return next(new UnauthorizedError("Missing or invalid Authorization header"));
  }

  const token = header.slice("Bearer ".length).trim();
  if (!token) return next(new UnauthorizedError("Missing token"));

  try {
    // TODO: verify JWT and load/attach user.
    // const payload = verifyAccessToken(token);
    // req.user = { id: payload.sub, role: payload.role, orgId: payload.orgId };
    void token;
    return next(new UnauthorizedError("Authentication not implemented"));
  } catch {
    return next(new UnauthorizedError("Invalid or expired token"));
  }
}
