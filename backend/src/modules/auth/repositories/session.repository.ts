import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { db } from "../../../config/database.js";
import type { QueryExecutor } from "../../../database/transaction.js";
import type { CreateSessionData, UserSessionRecord } from "../types/auth.types.js";

const SESSION_COLUMNS = `
  id, user_id, refresh_token_hash, expires_at, revoked_at, created_at
`;

interface SessionRow extends RowDataPacket {
  id: number;
  user_id: number;
  refresh_token_hash: string;
  expires_at: Date;
  revoked_at: Date | null;
  created_at: Date;
}

function mapSession(row: SessionRow): UserSessionRecord {
  return {
    id: Number(row.id),
    userId: Number(row.user_id),
    refreshTokenHash: row.refresh_token_hash,
    expiresAt: row.expires_at,
    revokedAt: row.revoked_at,
    createdAt: row.created_at,
  };
}

/**
 * Refresh-token sessions (`user_sessions`).
 * Only SHA-256 token hashes are stored — never raw refresh tokens.
 *
 * Concurrency note (`lockForUpdate = true`): pass an executor from inside
 * `withTransaction` during token rotation so two parallel `/refresh` calls
 * with the same token cannot both succeed (prevents refresh-token replay).
 */
export class SessionRepository {
  async createSession(
    data: CreateSessionData,
    executor: QueryExecutor = db,
  ): Promise<UserSessionRecord> {
    const [result] = await executor.query<ResultSetHeader>(
      `INSERT INTO user_sessions (user_id, refresh_token_hash, expires_at)
       VALUES (?, ?, ?)`,
      [data.userId, data.refreshTokenHash, data.expiresAt],
    );

    const [rows] = await executor.query<SessionRow[]>(
      `SELECT ${SESSION_COLUMNS} FROM user_sessions WHERE id = ? LIMIT 1`,
      [Number(result.insertId)],
    );
    if (!rows[0]) throw new Error("Created session could not be reloaded");
    return mapSession(rows[0]);
  }

  /**
   * Find session by token hash REGARDLESS of revoked/expired state.
   * Needed for token-reuse detection: if a previously revoked refresh token
   * is presented again, auth service should revoke ALL sessions of that user.
   */
  async findByTokenHash(
    refreshTokenHash: string,
    executor: QueryExecutor = db,
    lockForUpdate = false,
  ): Promise<UserSessionRecord | null> {
    const sql = `SELECT ${SESSION_COLUMNS} FROM user_sessions
                 WHERE refresh_token_hash = ? LIMIT 1${lockForUpdate ? " FOR UPDATE" : ""}`;
    const [rows] = await executor.query<SessionRow[]>(sql, [refreshTokenHash]);
    return rows[0] ? mapSession(rows[0]) : null;
  }

  async findActiveByTokenHash(
    refreshTokenHash: string,
    executor: QueryExecutor = db,
    lockForUpdate = false,
  ): Promise<UserSessionRecord | null> {
    const sql = `SELECT ${SESSION_COLUMNS} FROM user_sessions
                 WHERE refresh_token_hash = ?
                   AND revoked_at IS NULL
                   AND expires_at > NOW()
                 LIMIT 1${lockForUpdate ? " FOR UPDATE" : ""}`;
    const [rows] = await executor.query<SessionRow[]>(sql, [refreshTokenHash]);
    return rows[0] ? mapSession(rows[0]) : null;
  }

  /** Idempotent revoke by session id — returns true only on first revoke. */
  async revokeSession(sessionId: number, executor: QueryExecutor = db): Promise<boolean> {
    const [result] = await executor.query<ResultSetHeader>(
      `UPDATE user_sessions SET revoked_at = NOW() WHERE id = ? AND revoked_at IS NULL`,
      [sessionId],
    );
    return result.affectedRows > 0;
  }

  async revokeByTokenHash(refreshTokenHash: string, executor: QueryExecutor = db): Promise<boolean> {
    const [result] = await executor.query<ResultSetHeader>(
      `UPDATE user_sessions SET revoked_at = NOW()
       WHERE refresh_token_hash = ? AND revoked_at IS NULL`,
      [refreshTokenHash],
    );
    return result.affectedRows > 0;
  }

  /** Revoke every active session of a user (logout-all-devices / password change / token theft). */
  async revokeAllForUser(userId: number, executor: QueryExecutor = db): Promise<number> {
    const [result] = await executor.query<ResultSetHeader>(
      `UPDATE user_sessions SET revoked_at = NOW() WHERE user_id = ? AND revoked_at IS NULL`,
      [userId],
    );
    return result.affectedRows;
  }

  async listActiveByUserId(userId: number, executor: QueryExecutor = db): Promise<UserSessionRecord[]> {
    const [rows] = await executor.query<SessionRow[]>(
      `SELECT ${SESSION_COLUMNS} FROM user_sessions
       WHERE user_id = ? AND revoked_at IS NULL AND expires_at > NOW()
       ORDER BY created_at DESC`,
      [userId],
    );
    return rows.map(mapSession);
  }

  /** Housekeeping — delete old expired sessions (can be scheduled via cron/job later). */
  async deleteExpired(executor: QueryExecutor = db): Promise<number> {
    const [result] = await executor.query<ResultSetHeader>(
      `DELETE FROM user_sessions WHERE expires_at < NOW()`,
    );
    return result.affectedRows;
  }
}

export const sessionRepository = new SessionRepository();
