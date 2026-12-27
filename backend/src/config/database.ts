import { env } from "./env";

/**
 * Database connection.
 *
 * PRODUCTION NOTES:
 * - Keep connection logic in one place so the server and workers can reuse it.
 * - Export connect/disconnect so tests and graceful shutdown can control lifecycle.
 * - Use a single client instance (singleton) to avoid exhausting DB connections.
 *
 * Replace the placeholder below with your ORM/client of choice (Prisma, Drizzle,
 * Sequelize, Knex, Mongoose, etc.).
 */

// Example (Prisma):
// import { PrismaClient } from "@prisma/client";
// export const db = new PrismaClient({ log: env.NODE_ENV === "development" ? ["query", "error"] : ["error"] });

export const db = {} as unknown; // TODO: replace with real DB client

export async function connectDatabase(): Promise<void> {
  // await db.$connect();
  console.log(`[db] connected (${env.NODE_ENV})`);
}

export async function disconnectDatabase(): Promise<void> {
  // await db.$disconnect();
  console.log("[db] disconnected");
}
