import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { db } from "../../../config/database.js";
import type { QueryExecutor } from "../../../database/transaction.js";
import type { CreateTokenData, TokenRecord } from "../types/auth.types.js";

const TOKEN_COLUMNS = `id, user_id, token_hash, expires_at, used_at, created_at`;

interface TokenRow extends RowDataPacket {
  id: number;
  user_id: number;
  token_hash: string;
  expires_at: Date;
  used_at: Date | null;
  created_at: Date;
}

function mapToken(row: TokenRow): TokenRecord {
  return {
    id: Number(row.id),
    userId: Number(row.user_id),
    tokenHash: row.token_hash,
    expiresAt: row.expires_at,
    usedAt: row.used_at,
    createdAt: row.created_at,
  };
}

/**
 * Shared implementation for tables with identical shape:
 * `password_reset_tokens` and `email_verification_tokens`.
 *
 * NOTE: `tableName` is NEVER user-supplied — it is only set by the hardcoded
 * subclass constructors below/above, so interpolating it in SQL is safe.
 */
export abstract class BaseTokenRepository {
  protected constructor(private readonly tableName: string) {}

  async createToken(data: CreateTokenData, executor: QueryExecutor = db): Promise<TokenRecord> {
    const [result] = await executor.query<ResultSetHeader>(
      `INSERT INTO ${this.tableName} (user_id, token_hash, expires_at) VALUES (?, ?, ?)`,
      [data.userId, data.tokenHash, data.expiresAt],
    );

    const [rows] = await executor.query<TokenRow[]>(
      `SELECT ${TOKEN_COLUMNS} FROM ${this.tableName} WHERE id = ? LIMIT 1`,
      [Number(result.insertId)],
    );
    if (!rows[0]) throw new Error("Created token could not be reloaded");
    return mapToken(rows[0]);
  }

  async findByTokenHash(
    tokenHash: string,
    executor: QueryExecutor = db,
    lockForUpdate = false,
  ): Promise<TokenRecord | null> {
    const sql = `SELECT ${TOKEN_COLUMNS} FROM ${this.tableName}
                 WHERE token_hash = ? LIMIT 1${lockForUpdate ? " FOR UPDATE" : ""}`;
    const [rows] = await executor.query<TokenRow[]>(sql, [tokenHash]);
    return rows[0] ? mapToken(rows[0]) : null;
  }

  /** Token must be unused AND unexpired. Use `lockForUpdate` inside a transaction to consume safely. */
  async findValidByTokenHash(
    tokenHash: string,
    executor: QueryExecutor = db,
    lockForUpdate = false,
  ): Promise<TokenRecord | null> {
    const sql = `SELECT ${TOKEN_COLUMNS} FROM ${this.tableName}
                 WHERE token_hash = ? AND used_at IS NULL AND expires_at > NOW()
                 LIMIT 1${lockForUpdate ? " FOR UPDATE" : ""}`;
    const [rows] = await executor.query<TokenRow[]>(sql, [tokenHash]);
    return rows[0] ? mapToken(rows[0]) : null;
  }

  /**
   * Atomically mark token as used — returns `false` if it was already used.
   * Checking `used_at IS NULL` in WHERE makes single-use enforcement race-safe.
   */
  async markAsUsed(tokenId: number, executor: QueryExecutor = db): Promise<boolean> {
    const [result] = await executor.query<ResultSetHeader>(
      `UPDATE ${this.tableName} SET used_at = NOW() WHERE id = ? AND used_at IS NULL`,
      [tokenId],
    );
    return result.affectedRows > 0;
  }

  /** Mark all outstanding tokens of a user as used (e.g. before issuing a fresh reset link). */
  async invalidateAllForUser(userId: number, executor: QueryExecutor = db): Promise<number> {
    const [result] = await executor.query<ResultSetHeader>(
      `UPDATE ${this.tableName} SET used_at = NOW() WHERE user_id = ? AND used_at IS NULL`,
      [userId],
    );
    return result.affectedRows;
  }

  async deleteExpired(executor: QueryExecutor = db): Promise<number> {
    const [result] = await executor.query<ResultSetHeader>(
      `DELETE FROM ${this.tableName} WHERE expires_at < NOW()`,
    );
    return result.affectedRows;
  }
}
