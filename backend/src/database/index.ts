import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type Command = "migrate" | "seed" | "all";

function usage(): never {
  console.log(`
Usage:
  npm run db:migrate                 Run all migrations in src/database/migrations/
  npm run db:seed                    Run all seeds in src/database/seeds/
  npm run db:setup                   Run migrations, then seeds

Optional filter (matches filename):
  npm run db:migrate -- 001          Run only migration files containing "001"
  npm run db:seed -- 01              Run only seed files containing "01"

Examples:
  npm run db:migrate -- 001
  npm run db:seed -- 01
`);
  process.exit(1);
}

function getSqlFiles(dir: string, filter?: string): string[] {
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir)
    .filter((name) => name.toLowerCase().endsWith(".sql"))
    .filter((name) => (filter ? name.includes(filter) : true))
    .sort((a, b) => a.localeCompare(b))
    .map((name) => path.join(dir, name));
}

async function runFiles(connection: mysql.Connection, files: string[], label: string) {
  if (files.length === 0) {
    console.log(`[db] No ${label} files matched.`);
    return;
  }

  for (const file of files) {
    const rel = path.relative(process.cwd(), file);
    const sql = fs.readFileSync(file, "utf8");

    console.log(`[db] Running ${label}: ${rel}`);
    await connection.query(sql);
    console.log(`[db] OK: ${rel}`);
  }
}

async function main() {
  const command = process.argv[2] as Command | undefined;
  const filter = process.argv[3];

  if (!command || !["migrate", "seed", "all"].includes(command)) {
    usage();
  }

  const host = process.env.DB_HOST ?? "127.0.0.1";
  const port = Number(process.env.DB_PORT ?? "3306");
  const user = process.env.DB_USER ?? "root";
  const password = process.env.DB_PASSWORD ?? "";
  const database = process.env.DB_NAME ?? "commerceos";

  const migrationsDir = path.join(__dirname, "migrations");
  const seedsDir = path.join(__dirname, "seeds");

  const migrationFiles = command === "seed" ? [] : getSqlFiles(migrationsDir, filter);
  const seedFiles = command === "migrate" ? [] : getSqlFiles(seedsDir, filter);

  if (migrationFiles.length === 0 && seedFiles.length === 0) {
    console.log("[db] Nothing to run. Check the command/filter and that .sql files exist.");
    process.exit(1);
  }

  console.log(`[db] Connecting to ${user}@${host}:${port}/${database} ...`);

  const connection = await mysql.createConnection({
    host,
    port,
    user,
    password,
    database,
    multipleStatements: true,
  });

  try {
    if (command === "migrate" || command === "all") {
      await runFiles(connection, migrationFiles, "migration");
    }
    if (command === "seed" || command === "all") {
      await runFiles(connection, seedFiles, "seed");
    }

    console.log("[db] Done.");
  } finally {
    await connection.end();
  }
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[db] Failed: ${message}`);
  process.exit(1);
});
