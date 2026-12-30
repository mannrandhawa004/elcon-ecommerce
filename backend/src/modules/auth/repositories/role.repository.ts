import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { db } from "../../../config/database.js";
import type { QueryExecutor } from "../../../database/transaction.js";
import { NotFoundError } from "../../../shared/errors/index.js";
import type { RoleRecord } from "../types/auth.types.js";

interface RoleRow extends RowDataPacket {
  id: number;
  name: string;
  description: string | null;
  created_at: Date;
}

function mapRole(row: RoleRow): RoleRecord {
  return {
    id: Number(row.id),
    name: row.name,
    description: row.description,
    createdAt: row.created_at,
  };
}

/**
 * Roles & user_roles data access.
 * Look up roles by NAME in service code (IDs are auto-increment and environment-dependent).
 */
export class RoleRepository {
  async findAll(executor: QueryExecutor = db): Promise<RoleRecord[]> {
    const [rows] = await executor.query<RoleRow[]>(
      `SELECT id, name, description, created_at FROM roles ORDER BY id`,
    );
    return rows.map(mapRole);
  }

  async findById(id: number, executor: QueryExecutor = db): Promise<RoleRecord | null> {
    const [rows] = await executor.query<RoleRow[]>(
      `SELECT id, name, description, created_at FROM roles WHERE id = ? LIMIT 1`,
      [id],
    );
    return rows[0] ? mapRole(rows[0]) : null;
  }

  async findByName(name: string, executor: QueryExecutor = db): Promise<RoleRecord | null> {
    const [rows] = await executor.query<RoleRow[]>(
      `SELECT id, name, description, created_at FROM roles WHERE name = ? LIMIT 1`,
      [name],
    );
    return rows[0] ? mapRole(rows[0]) : null;
  }

  async findRolesByUserId(userId: number, executor: QueryExecutor = db): Promise<RoleRecord[]> {
    const [rows] = await executor.query<RoleRow[]>(
      `SELECT r.id, r.name, r.description, r.created_at
       FROM roles r
       INNER JOIN user_roles ur ON ur.role_id = r.id
       WHERE ur.user_id = ?
       ORDER BY r.id`,
      [userId],
    );
    return rows.map(mapRole);
  }

  async getUserRoleNames(userId: number, executor: QueryExecutor = db): Promise<string[]> {
    const [rows] = await executor.query<(RowDataPacket & { name: string })[]>(
      `SELECT r.name
       FROM roles r
       INNER JOIN user_roles ur ON ur.role_id = r.id
       WHERE ur.user_id = ?
       ORDER BY r.id`,
      [userId],
    );
    return rows.map((row) => row.name);
  }

  /**
   * Idempotent role assignment (PK `(user_id, role_id)` prevents duplicates).
   * Returns `true` only when a new assignment was added.
   */
  async assignRoleToUser(
    userId: number,
    roleId: number,
    executor: QueryExecutor = db,
  ): Promise<boolean> {
    const [result] = await executor.query<ResultSetHeader>(
      `INSERT IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)`,
      [userId, roleId],
    );
    return result.affectedRows > 0;
  }

  /** Assign by role name — throws `NotFoundError` if role name is unknown (never silently skips a typo). */
  async assignRoleByName(
    userId: number,
    roleName: string,
    executor: QueryExecutor = db,
  ): Promise<boolean> {
    const role = await this.findByName(roleName, executor);
    if (!role) {
      throw new NotFoundError(`Role '${roleName}' does not exist`);
    }
    return this.assignRoleToUser(userId, role.id, executor);
  }

  async removeRoleFromUser(
    userId: number,
    roleId: number,
    executor: QueryExecutor = db,
  ): Promise<boolean> {
    const [result] = await executor.query<ResultSetHeader>(
      `DELETE FROM user_roles WHERE user_id = ? AND role_id = ?`,
      [userId, roleId],
    );
    return result.affectedRows > 0;
  }

  async removeRoleByName(
    userId: number,
    roleName: string,
    executor: QueryExecutor = db,
  ): Promise<boolean> {
    const [result] = await executor.query<ResultSetHeader>(
      `DELETE ur FROM user_roles ur
       INNER JOIN roles r ON r.id = ur.role_id
       WHERE ur.user_id = ? AND r.name = ?`,
      [userId, roleName],
    );
    return result.affectedRows > 0;
  }
}

export const roleRepository = new RoleRepository();
