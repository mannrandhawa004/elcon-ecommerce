import { BaseTokenRepository } from "./base-token.repository.js";

/** Email verification token hashes (`email_verification_tokens`). */
export class EmailVerificationTokenRepository extends BaseTokenRepository {
  constructor() {
    super("email_verification_tokens");
  }
}

export const emailVerificationTokenRepository = new EmailVerificationTokenRepository();
