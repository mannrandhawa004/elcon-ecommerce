import bcrypt from "bcryptjs";
import { env } from "../../config/env.js";
import { BadRequestError } from "../errors/index.js";

/**
 * Password hashing utilities (bcrypt).
 *
 * Production rules:
 * - Always use async `bcrypt.hash` / `bcrypt.compare` — sync versions block the
 *   Node event loop (bcrypt is intentionally CPU-expensive).
 * - bcrypt only uses the first 72 BYTES of a password. Instead of silently
 *   truncating two different passwords into the same hash, reject > 72 bytes.
 * - Store ONLY the bcrypt hash (salt is embedded in the hash string itself,
 *   so `users.password_hash VARCHAR(255)` needs no separate salt column).
 */

/** bcrypt input limit (72 bytes, not 72 characters — UTF-8 chars can be >1 byte). */
const BCRYPT_MAX_PASSWORD_BYTES = 72;

export async function hashPassword(password: string): Promise<string> {
  if (!password) {
    throw new BadRequestError("Password is required");
  }
  if (Buffer.byteLength(password, "utf8") > BCRYPT_MAX_PASSWORD_BYTES) {
    throw new BadRequestError(`Password must not exceed ${BCRYPT_MAX_PASSWORD_BYTES} bytes`);
  }

  const salt = await bcrypt.genSalt(env.bcrypt.saltRounds);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  if (!password || !passwordHash) return false;

  try {
    return await bcrypt.compare(password, passwordHash);
  } catch {
    // Malformed/legacy hash string: fail closed, never throw 500 on login.
    return false;
  }
}

let dummyHashPromise: Promise<string> | null = null;

/**
 * Timing-attack mitigation for login:
 * When an email does NOT exist in DB, still run a real bcrypt compare against
 * a cached dummy hash (at the exact same salt-round cost) so response timing
 * doesn't reveal whether the email is registered.
 */
export async function verifyDummyPassword(password: string): Promise<boolean> {
  if (!dummyHashPromise) {
    dummyHashPromise = hashPassword("dummy-password-for-constant-time-login-check");
  }
  const dummyHash = await dummyHashPromise;
  try {
    await bcrypt.compare(password || "dummy", dummyHash);
  } catch {
    // Ignore — result is always false.
  }
  return false;
}

/**
 * Returns true when an existing hash was generated with fewer salt rounds
 * than current config — lets you transparently rehash on next successful login.
 */
export function needsPasswordRehash(passwordHash: string): boolean {
  try {
    return bcrypt.getRounds(passwordHash) < env.bcrypt.saltRounds;
  } catch {
    return true;
  }
}
