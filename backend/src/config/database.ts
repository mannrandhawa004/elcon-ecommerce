import mysql from "mysql2/promise";
import { env } from "./env.js";
import chalk from "chalk";

/**
 * MySQL connection pool.
 * Using a pool is production-friendly (reuses connections, handles concurrency).
 */
export const db = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.name,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // Local dev: MySQL 8 default auth (caching_sha2_password) may require this
  // when connecting without TLS. For production, prefer TLS instead.
  allowPublicKeyRetrieval: true,
});

export async function connectDatabase(): Promise<void> {
  const connection = await db.getConnection();
  await connection.ping();
  connection.release();
  console.log(chalk.blueBright(`[db] MySQL connected (${env.db.host}:${env.db.port}/${env.db.name})`));
}

export async function disconnectDatabase(): Promise<void> {
  await db.end();
  console.log(chalk.blueBright("[db] MySQL disconnected"));
}
