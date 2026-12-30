import type { Algorithm, SignOptions, VerifyOptions } from "jsonwebtoken";
import { env } from "./env.js";

/**
 * JWT configuration (single source of truth for token signing/verification).
 *
 * Security choices:
 * - `algorithm` is pinned to HS256 and `algorithms: ['HS256']` is enforced on
 *   verify, so tokens signed with `alg: none` or asymmetric confusion are rejected.
 * - Access and refresh tokens use SEPARATE secrets so leaking one never forges
 *   the other, plus `issuer`/`audience` are checked on every verify.
 * - Refresh tokens also carry a `type` claim (checked in code) so an access
 *   token can never be used at the `/refresh` endpoint and vice versa.
 */
export const jwtConfig = {
  algorithm: "HS256" as Algorithm,
  verifyOptions: {
    algorithms: ["HS256"] as Algorithm[],
    issuer: env.jwt.issuer,
    audience: env.jwt.audience,
  } satisfies VerifyOptions,
  signBaseOptions: {
    algorithm: "HS256" as Algorithm,
    issuer: env.jwt.issuer,
    audience: env.jwt.audience,
  },
  access: {
    secret: env.jwt.accessSecret,
    expiresIn: env.jwt.accessExpiresIn as SignOptions["expiresIn"],
  },
  refresh: {
    secret: env.jwt.refreshSecret,
    expiresIn: env.jwt.refreshExpiresIn as SignOptions["expiresIn"],
  },
};

export type JwtConfig = typeof jwtConfig;
