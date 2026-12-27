/**
 * Express type augmentation.
 *
 * WHY: Lets TypeScript know about custom properties we attach to req
 * (e.g. req.user from authenticate middleware) without `any` casts.
 */
export interface AuthUser {
  id: string;
  role: string;
  orgId?: string;
  storeId?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export {};
