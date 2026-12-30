import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { db } from "../../../config/database.js";
import { isDuplicateEntryError } from "../../../database/errors.js";
import type { QueryExecutor } from "../../../database/transaction.js";
import { ConflictError } from "../../../shared/errors/index.js";
import type { UserStatus } from "../../../shared/types/auth.types.js";
import type { CreateUserData, UserRecord, UserWithPassword } from "../types/auth.types.js";

const USER_COLUMNS = `
  id, name, email, phone, status,
  email_verified_at, phone_verified_at, last_login_at, created_at, updated_at
`;

interface UserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  status: string;
  email_verified_at: Date | null;
  phone_verified_at: Date | null;
  last_login_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

interface UserWithPasswordRow extends UserRow {
  password_hash: string;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function mapUser(row: UserRow): UserRecord {
  return {
    id: Number(row.id),
    name: row.name,
    email: row.email,
    phone: row.phone,
    status: row.status as UserStatus,
    emailVerifiedAt: row.email_verified_at,
    phoneVerifiedAt: row.phone_verified_at,
    lastLoginAt: row.last_login_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapUserWithPassword(row: UserWithPasswordRow): UserWithPassword {
  return { ...mapUser(row), passwordHash: row.password_hash };
}

/**
 * Users table data access.
 * - Never returns `password_hash` except via explicit `*WithPassword` methods.
 * - All methods accept an optional transaction `executor`.
 */
export class UserRepository {
  async findById(id: number, executor: QueryExecutor = db): Promise<UserRecord | null> {
    const [rows] = await executor.query<UserRow[]>(
      `SELECT ${USER_COLUMNS} FROM users WHERE id = ? LIMIT 1`,
      [id],
    );
    return rows[0] ? mapUser(rows[0]) : null;
  }

  async findByIdWithPassword(
    id: number,
    executor: QueryExecutor = db,
  ): Promise<UserWithPassword | null> {
    const [rows] = await executor.query<UserWithPasswordRow[]>(
      `SELECT ${USER_COLUMNS}, password_hash FROM users WHERE id = ? LIMIT 1`,
      [id],
    );
    return rows[0] ? mapUserWithPassword(rows[0]) : null;
  }

  async findByEmail(email: string, executor: QueryExecutor = db): Promise<UserRecord | null> {
    const [rows] = await executor.query<UserRow[]>(
      `SELECT ${USER_COLUMNS} FROM users WHERE email = ? LIMIT 1`,
      [normalizeEmail(email)],
    );
    return rows[0] ? mapUser(rows[0]) : null;
  }

  async findByEmailWithPassword(
    email: string,
    executor: QueryExecutor = db,
  ): Promise<UserWithPassword | null> {
    const [rows] = await executor.query<UserWithPasswordRow[]>(
      `SELECT ${USER_COLUMNS}, password_hash FROM users WHERE email = ? LIMIT 1`,
      [normalizeEmail(email)],
    );
    return rows[0] ? mapUserWithPassword(rows[0]) : null;
  }

  async findByPhone(phone: string, executor: QueryExecutor = db): Promise<UserRecord | null> {
    const [rows] = await executor.query<UserRow[]>(
      `SELECT ${USER_COLUMNS} FROM users WHERE phone = ? LIMIT 1`,
      [phone.trim()],
    );
    return rows[0] ? mapUser(rows[0]) : null;
  }

  async createUser(
    data: CreateUserData,
    executor: QueryExecutor = db,
  ): Promise<UserRecord> {
    const email = normalizeEmail(data.email);
    const phone = data.phone?.trim() ? data.phone.trim() : null;
    const status = data.status ?? "pending";

    try {
      const [result] = await executor.query<ResultSetHeader>(
        `INSERT INTO users (name, email, phone, password_hash, status)
         VALUES (?, ?, ?, ?, ?)`,
        [data.name.trim(), email, phone, data.passwordHash, status],
      );

      // Re-select with the SAME executor so transaction defaults/timestamps are exact.
      const user = await this.findById(Number(result.insertId), executor);
      if (!user) {
        throw new Error("Created user could not be reloaded");
      }
      return user;
    } catch (error) {
      if (isDuplicateEntryError(error)) {
        const msg = (error as Error).message;
        if (msg.includes("phone")) {
          throw new ConflictError("Phone number is already in use");
        }
        throw new ConflictError("Email is already registered");
      }
      throw error;
    }
  }

  async updateStatus(
    userId: number,
    status: UserStatus,
    executor: QueryExecutor = db,
  ): Promise<boolean> {
    const [result] = await executor.query<ResultSetHeader>(
      `UPDATE users SET status = ? WHERE id = ?`,
      [status, userId],
    );
    return result.affectedRows > 0;
  }

  async updatePasswordHash(
    userId: number,
    passwordHash: string,
    executor: QueryExecutor = db,
  ): Promise<boolean> {
    const [result] = await executor.query<ResultSetHeader>(
      `UPDATE users SET password_hash = ? WHERE id = ?`,
      [passwordHash, userId],
    );
    return result.affectedRows > 0;
  }

  async markEmailVerified(userId: number, executor: QueryExecutor = db): Promise<boolean> {
    const [result] = await executor.query<ResultSetHeader>(
      `UPDATE users SET email_verified_at = COALESCE(email_verified_at, NOW()) WHERE id = ?`,
      [userId],
    );
    return result.affectedRows > 0;
  }

  async markPhoneVerified(userId: number, executor: QueryExecutor = db): Promise<boolean> {
    const [result] = await executor.query<ResultSetHeader>(
      `UPDATE users SET phone_verified_at = COALESCE(phone_verified_at, NOW()) WHERE id = ?`,
      [userId],
    );
    return result.affectedRows > 0;
  }

  async updateLastLogin(userId: number, executor: QueryExecutor = db): Promise<boolean> {
    const [result] = await executor.query<ResultSetHeader>(
      `UPDATE users SET last_login_at = NOW() WHERE id = ?`,
      [userId],
    );
    return result.affectedRows > 0;
  }
}

export const userRepository = new UserRepository();
