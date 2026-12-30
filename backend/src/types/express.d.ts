import type { AuthUser } from "../shared/types/auth.types.js";

/**
 * Express type augmentation.
 *
 * WHY: Lets TypeScript know about `req.user` (attached by `authenticate`).
 * AuthUser shape lives in `src/shared/types/auth.types.ts` and supports our
 * multi-role marketplace RBAC (`roles: string[]`, `permissions: string[]`).
 */
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export type { AuthUser };
