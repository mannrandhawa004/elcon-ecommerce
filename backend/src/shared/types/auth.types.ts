import type { PERMISSIONS, ROLE_NAMES, USER_STATUSES } from "../constants/rbac.constants.js";

export type SystemRoleName = (typeof ROLE_NAMES)[keyof typeof ROLE_NAMES];
/** Known system role names with autocomplete, plus any custom role from DB. */
export type RoleName = SystemRoleName | (string & {});

export type KnownPermissionKey = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
/** Known permission keys with autocomplete, plus any custom key from DB. */
export type PermissionKey = KnownPermissionKey | (string & {});

export type UserStatus = (typeof USER_STATUSES)[number];

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

/**
 * Authenticated principal attached to `req.user` by `authenticate` middleware.
 *
 * Design note: access JWTs carry `sub` + `roles` only (compact payload).
 * `authenticate` hydrates `permissions` from DB/Redis so permission changes
 * don't require waiting for JWT expiry to take effect.
 */
export interface AuthUser {
  id: number;
  roles: RoleName[];
  permissions: PermissionKey[];
}

/** JWT access-token payload (standard JWT `sub` is always a string). */
export interface AccessTokenClaims {
  sub: string;
  roles: RoleName[];
  type: "access";
  iat: number;
  exp: number;
}

/** JWT refresh-token payload. `jti` makes every token unique per issuance. */
export interface RefreshTokenClaims {
  sub: string;
  jti: string;
  type: "refresh";
  iat: number;
  exp: number;
}
