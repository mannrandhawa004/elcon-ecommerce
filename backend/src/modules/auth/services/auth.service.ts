import type { AuthTokens, LoginInput, RegisterInput } from "../types/auth.types.js";

/**
 * Auth service owns authentication business rules.
 *
 * Real implementation would:
 * - hash passwords (bcrypt/argon2)
 * - create user + org in a transaction
 * - issue JWT access/refresh tokens
 * - store refresh token (hashed) for rotation/revocation
 */
export class AuthService {
  async register(_input: RegisterInput): Promise<{ userId: string } & AuthTokens> {
    // TODO: implement
    throw new Error("Not implemented");
  }

  async login(_input: LoginInput): Promise<AuthTokens> {
    // TODO: implement
    throw new Error("Not implemented");
  }

  async refresh(_refreshToken: string): Promise<AuthTokens> {
    // TODO: verify, rotate, revoke old token
    throw new Error("Not implemented");
  }

  async logout(_userId: string, _refreshToken: string): Promise<void> {
    // TODO: revoke refresh token
  }
}

export const authService = new AuthService();
