import type { PoolConnection, QueryResult } from "mysql2/promise";
import { db } from "../config/database.js";

/**
 * Minimal query interface satisfied by BOTH `db` (Pool) and `PoolConnection`.
 *
 * WHY: Repository methods accept an optional `executor: QueryExecutor = db`.
 * - Standalone read/write -> omit executor (uses pool, auto-managed).
 * - Inside a transaction -> pass `conn` from `withTransaction` so every query
 *   runs on the SAME connection and is committed/rolled back together.
 */
export type QueryExecutor = {
  query<T extends QueryResult>(sql: string, values?: unknown[]): Promise<[T, unknown]>;
};

/**
 * Run `fn` inside a MySQL transaction.
 * - Commits when `fn` resolves.
 * - Rolls back when `fn` throws (and rethrows the original error).
 * - Always releases the connection back to the pool.
 */
export async function withTransaction<T>(
  fn: (connection: PoolConnection) => Promise<T>,
): Promise<T> {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();
    const result = await fn(connection);
    await connection.commit();
    return result;
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      // Preserve the original business/DB error, log rollback issue only.
      console.error("[db] Transaction rollback failed:", (rollbackError as Error).message);
    }
    throw error;
  } finally {
    connection.release();
  }
}
