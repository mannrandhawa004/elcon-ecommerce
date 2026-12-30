import { BaseTokenRepository } from "./base-token.repository.js";

/** Password reset token hashes (`password_reset_tokens`). */
export class PasswordResetTokenRepository extends BaseTokenRepository {
  constructor() {
    super("password_reset_tokens");
  }
}

export const passwordResetTokenRepository = new PasswordResetTokenRepository();
