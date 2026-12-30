import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import { jwtConfig } from "../../config/jwt.js";
import { UnauthorizedError } from "../errors/index.js";
import type { AccessTokenClaims, RefreshTokenClaims, RoleName } from "../types/auth.types.js";
import { generateTokenId } from "./token.js";

/**
 * JWT signing and verification (access + refresh).
 *
 * - `sub` (subject) is the user ID as a string (JWT standard).
 * - `type` claim distinguishes access vs refresh tokens; combined with separate
 *   secrets, using a refresh token as an access token (or vice versa) is rejected.
 * - Never passes `sub` in payload AND `subject` option together (jsonwebtoken throws).
 */

function toClaimsError(error: unknown, kind: "access" | "refresh"): UnauthorizedError {
  const label = kind === "access" ? "Access token" : "Refresh token";
  if (error instanceof jwt.TokenExpiredError) {
    return new UnauthorizedError(`${label} has expired`, "TOKEN_EXPIRED");
  }
  return new UnauthorizedError(`${label} is invalid`, "INVALID_TOKEN");
}

function assertValidSubjectAndTimestamps(
  decoded: string | JwtPayload,
  expectedType: "access" | "refresh",
  label: string,
): asserts decoded is JwtPayload & { sub: string; type: "access" | "refresh"; iat: number; exp: number } {
  if (typeof decoded === "string") {
    throw new UnauthorizedError(`${label} is invalid`, "INVALID_TOKEN");
  }
  if (
    decoded.type !== expectedType ||
    typeof decoded.sub !== "string" ||
    !/^[1-9]\d*$/.test(decoded.sub) ||
    typeof decoded.iat !== "number" ||
    typeof decoded.exp !== "number"
  ) {
    throw new UnauthorizedError(`${label} has invalid claims`, "INVALID_TOKEN");
  }
}

export function signAccessToken(input: { userId: number; roles: RoleName[] }): string {
  return jwt.sign({ type: "access", roles: input.roles } satisfies Pick<AccessTokenClaims, "type" | "roles">, jwtConfig.access.secret, {
    ...jwtConfig.signBaseOptions,
    expiresIn: jwtConfig.access.expiresIn,
    subject: String(input.userId),
  });
}

export function signRefreshToken(input: { userId: number }): string {
  return jwt.sign({ type: "refresh" }, jwtConfig.refresh.secret, {
    ...jwtConfig.signBaseOptions,
    expiresIn: jwtConfig.refresh.expiresIn,
    subject: String(input.userId),
    jwtid: generateTokenId(),
  });
}

export function verifyAccessToken(token: string): AccessTokenClaims {
  try {
    const decoded = jwt.verify(token, jwtConfig.access.secret, jwtConfig.verifyOptions);
    assertValidSubjectAndTimestamps(decoded, "access", "Access token");
    if (!Array.isArray(decoded.roles) || !decoded.roles.every((r) => typeof r === "string")) {
      throw new UnauthorizedError("Access token has invalid roles claim", "INVALID_TOKEN");
    }
    return {
      sub: decoded.sub,
      roles: decoded.roles as RoleName[],
      type: "access",
      iat: decoded.iat,
      exp: decoded.exp,
    };
  } catch (error) {
    throw toClaimsError(error, "access");
  }
}

export function verifyRefreshToken(token: string): RefreshTokenClaims & { expiresAt: Date } {
  try {
    const decoded = jwt.verify(token, jwtConfig.refresh.secret, jwtConfig.verifyOptions);
    assertValidSubjectAndTimestamps(decoded, "refresh", "Refresh token");
    if (typeof decoded.jti !== "string" || !decoded.jti) {
      throw new UnauthorizedError("Refresh token has no jti", "INVALID_TOKEN");
    }
    return {
      sub: decoded.sub,
      jti: decoded.jti,
      type: "refresh",
      iat: decoded.iat,
      exp: decoded.exp,
      expiresAt: new Date(decoded.exp * 1000),
    };
  } catch (error) {
    throw toClaimsError(error, "refresh");
  }
}
