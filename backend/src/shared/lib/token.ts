import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";

/**
 * Token helpers for refresh sessions, password reset and email verification.
 *
 * WHY SHA-256 (not bcrypt) for these tokens?
 * - Refresh/reset/verification tokens are high-entropy random strings (256 bits),
 *   NOT human-chosen passwords — brute-forcing them is infeasible.
 * - SHA-256 is deterministic and indexed (`UNIQUE KEY` on the hash column), so
 *   lookup is a single fast `WHERE token_hash = ?` query (bcrypt salts prevent lookup by index).
 */

/** Generate a cryptographically secure, URL-safe token (default 256 bits entropy). */
export function generateSecureToken(byteLength = 32): string {
  return randomBytes(byteLength).toString("base64url");
}

/** Generate a UUID v4 — used as JWT `jti` so two tokens never collide within the same second. */
export function generateTokenId(): string {
  return randomUUID();
}

/** SHA-256 hex digest (64 chars — fits comfortably in `VARCHAR(255)`). */
export function hashToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

/** Constant-time comparison of two token hashes (defense-in-depth). */
export function safeCompareHashes(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}
