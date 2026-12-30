import dotenv from "dotenv";

dotenv.config();

function required(name: string): string {
  const value = process.env[name];
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function requiredSecret(name: string): string {
  const value = required(name);
  if (value.length < 32) {
    throw new Error(`${name} must be at least 32 characters long (use 64+ random bytes hex in prod)`);
  }
  return value;
}

/**
 * JWT duration string like '15m', '7d', '3600s'.
 * WHY strict format: jsonwebtoken passes strings to `ms`, where '15' (no unit)
 * silently means 15 milliseconds instead of 15 seconds.
 */
function jwtDuration(name: string, fallback: string): string {
  const value = process.env[name] ?? fallback;
  if (!/^\d+[smhdw]$/.test(value)) {
    throw new Error(`${name} must match /^\\d+[smhdw]$/ (e.g. '15m', '7d'), got '${value}'`);
  }
  return value;
}

function bcryptSaltRounds(): number {
  const rounds = Number(process.env.BCRYPT_SALT_ROUNDS ?? 12);
  if (!Number.isInteger(rounds) || rounds < 4 || rounds > 14) {
    throw new Error(`BCRYPT_SALT_ROUNDS must be an integer between 4 and 14, got ${rounds}`);
  }
  return rounds;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 5000),

  db: {
    host: required("DB_HOST"),
    port: Number(process.env.DB_PORT ?? 3306),
    user: required("DB_USER"),
    // Local MySQL often allows empty passwords; keep optional.
    password: process.env.DB_PASSWORD ?? "",
    name: required("DB_NAME"),
  },

  redis: {
    host: required("REDIS_HOST"),
    port: Number(process.env.REDIS_PORT ?? 6379),
    // Local Redis has no auth by default; set this when using a protected Redis.
    password: process.env.REDIS_PASSWORD || undefined,
  },

  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:3000",

  jwt: {
    accessSecret: requiredSecret("JWT_ACCESS_SECRET"),
    refreshSecret: requiredSecret("JWT_REFRESH_SECRET"),
    accessExpiresIn: jwtDuration("JWT_ACCESS_EXPIRES_IN", "15m"),
    refreshExpiresIn: jwtDuration("JWT_REFRESH_EXPIRES_IN", "7d"),
    issuer: process.env.JWT_ISSUER ?? "commerceos-api",
    audience: process.env.JWT_AUDIENCE ?? "commerceos-client",
  },

  bcrypt: {
    saltRounds: bcryptSaltRounds(),
  },

  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME ?? "",
    apiKey: process.env.CLOUDINARY_API_KEY ?? "",
    apiSecret: process.env.CLOUDINARY_API_SECRET ?? "",
  },
};

export type Env = typeof env;
