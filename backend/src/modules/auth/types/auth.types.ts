import type { RoleName, UserStatus } from "../../../shared/types/auth.types.js";

export type { AuthTokens, RoleName, UserStatus } from "../../../shared/types/auth.types.js";

/** Inputs for future auth endpoints (Phase 2+). Never includes role from client. */
export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

/* ------------------------------------------------------------------------- */
/* Repository DTOs & records (camelCase domain shape, mapped from DB rows)     */
/* ------------------------------------------------------------------------- */

/** Safe user record — NEVER contains `password_hash`. */
export interface UserRecord {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  status: UserStatus;
  emailVerifiedAt: Date | null;
  phoneVerifiedAt: Date | null;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

/** User record including password hash — ONLY returned by `*WithPassword` lookups. */
export interface UserWithPassword extends UserRecord {
  passwordHash: string;
}

export interface CreateUserData {
  name: string;
  email: string;
  phone?: string | null;
  passwordHash: string;
  status?: UserStatus;
}

export interface RoleRecord {
  id: number;
  name: string;
  description: string | null;
  createdAt: Date;
}

export interface PermissionRecord {
  id: number;
  permissionKey: string;
  description: string | null;
  createdAt: Date;
}

export interface UserSessionRecord {
  id: number;
  userId: number;
  refreshTokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
}

export interface CreateSessionData {
  userId: number;
  refreshTokenHash: string;
  expiresAt: Date;
}

/** Shape shared by `password_reset_tokens` and `email_verification_tokens`. */
export interface TokenRecord {
  id: number;
  userId: number;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
}

export interface CreateTokenData {
  userId: number;
  tokenHash: string;
  expiresAt: Date;
}
