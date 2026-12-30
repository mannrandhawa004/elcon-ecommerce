import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { db } from "../../../config/database.js";
import type { QueryExecutor } from "../../../database/transaction.js";
import type { PermissionRecord } from "../types/auth.types.js";

interface PermissionRow extends RowDataPacket {
  id: number;
  permission_key: string;
  description: string | null;
  created_at: Date;
}

function mapPermission(row: PermissionRow): PermissionRecord {
  return {
    id: Number(row.id),
    permissionKey: row.permission_key,
    description: row.description,
    createdAt: row.created_at,
  };
}

/**
 * Permissions & role_permissions data access.
 * Also provides union permission lookups across ALL roles a user holds
 * (e.g. a user with `customer` + `seller` gets the union of both roles' permissions).
 */
export class PermissionRepository {
  async findAll(executor: QueryExecutor = db): Promise<PermissionRecord[]> {
    const [rows] = await executor.query<PermissionRow[]>(
      `SELECT id, permission_key, description, created_at FROM permissions ORDER BY permission_key`,
    );
    return rows.map(mapPermission);
  }

  async findByKey(
    permissionKey: string,
    executor: QueryExecutor = db,
  ): Promise<PermissionRecord | null> {
    const [rows] = await executor.query<PermissionRow[]>(
      `SELECT id, permission_key, description, created_at FROM permissions WHERE permission_key = ? LIMIT 1`,
      [permissionKey],
    );
    return rows[0] ? mapPermission(rows[0]) : null;
  }

  async findByUserId(userId: number, executor: QueryExecutor = db): Promise<PermissionRecord[]> {
    const [rows] = await executor.query<PermissionRow[]>(
      `SELECT DISTINCT p.id, p.permission_key, p.description, p.created_at
       FROM permissions p
       INNER JOIN role_permissions rp ON rp.permission_id = p.id
       INNER JOIN user_roles ur ON ur.role_id = rp.role_id
       WHERE ur.user_id = ?
       ORDER BY p.permission_key`,
      [userId],
    );
    return rows.map(mapPermission);
  }

  /** Distinct permission keys for a user (union across all their roles). */
  async getPermissionKeysForUser(userId: number, executor: QueryExecutor = db): Promise<string[]> {
    const [rows] = await executor.query<(RowDataPacket & { permission_key: string })[]>(
      `SELECT DISTINCT p.permission_key
       FROM permissions p
       INNER JOIN role_permissions rp ON rp.permission_id = p.id
       INNER JOIN user_roles ur ON ur.role_id = rp.role_id
       WHERE ur.user_id = ?
       ORDER BY p.permission_key`,
      [userId],
    );
    return rows.map((row) => row.permission_key);
  }

  /** Distinct permission keys for a set of role IDs (e.g. when building JWT / cache). */
  async getPermissionKeysForRoles(
    roleIds: number[],
    executor: QueryExecutor = db,
  ): Promise<string[]> {
    if (roleIds.length === 0) return [];

    const placeholders = roleIds.map(() => "?").join(", ");
    const [rows] = await executor.query<(RowDataPacket & { permission_key: string })[]>(
      `SELECT DISTINCT p.permission_key
       FROM permissions p
       INNER JOIN role_permissions rp ON rp.permission_id = p.id
       WHERE rp.role_id IN (${placeholders})
       ORDER BY p.permission_key`,
      roleIds,
    );
    return rows.map((row) => row.permission_key);
  }

  async hasPermission(
    userId: number,
    permissionKey: string,
    executor: QueryExecutor = db,
  ): Promise<boolean> {
    const [rows] = await executor.query<RowDataPacket[]>(
      `SELECT 1 AS ok
       FROM permissions p
       INNER JOIN role_permissions rp ON rp.permission_id = p.id
       INNER JOIN user_roles ur ON ur.role_id = rp.role_id
       WHERE ur.user_id = ? AND p.permission_key = ?
       LIMIT 1`,
      [userId, permissionKey],
    );
    return rows.length > 0;
  }

  async assignPermissionToRole(
    roleId: number,
    permissionId: number,
    executor: QueryExecutor = db,
  ): Promise<boolean> {
    const [result] = await executor.query<ResultSetHeader>(
      `INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)`,
      [roleId, permissionId],
    );
    return result.affectedRows > 0;
  }

  async removePermissionFromRole(
    roleId: number,
    permissionId: number,
    executor: QueryExecutor = db,
  ): Promise<boolean> {
    const [result] = await executor.query<ResultSetHeader>(
      `DELETE FROM role_permissions WHERE role_id = ? AND permission_id = ?`,
      [roleId, permissionId],
    );
    return result.affectedRows > 0;
  }
}

export const permissionRepository = new PermissionRepository();
