-- ============================================================================
-- Migration 001: Sync existing users / roles / user_sessions columns to the
--                latest 9-table auth design (one-time dev schema alignment).
--
-- Why this exists:
--   Your local `commerceos` DB currently has an OLDER version of these tables:
--     users.phone_number, users.status ENUM('active','inactive','suspended'),
--     users.email_verified / phone_verified, users.last_login
--     roles.create_at
--     user_sessions.expire_at
--   while your latest 9-table SQL uses:
--     users.phone, users.status VARCHAR(30) DEFAULT 'pending',
--     users.email_verified_at / phone_verified_at / last_login_at,
--     roles.created_at, user_sessions.expires_at.
--
--   Seed 01 expects the LATEST column names. Run this ONCE before Seed 01
--   (or drop & recreate all 9 tables using your latest SQL — `users` has 0 rows).
--
-- Safe to re-run on MariaDB (`IF EXISTS` / `IF NOT EXISTS`).
-- PowerShell:
--   Get-Content -Raw src/database/migrations/001_sync_auth_tables.sql | mysql -u root commerceos
-- ============================================================================

ALTER TABLE users
    CHANGE COLUMN IF EXISTS phone_number phone VARCHAR(20) NULL;

ALTER TABLE users
    MODIFY COLUMN status VARCHAR(30) NOT NULL DEFAULT 'pending';

-- Old boolean verification flags are replaced by timestamps.
-- (`users` is currently empty in local dev, so no data is lost.)
ALTER TABLE users DROP COLUMN IF EXISTS email_verified;
ALTER TABLE users DROP COLUMN IF EXISTS phone_verified;
ALTER TABLE users DROP COLUMN IF EXISTS last_login;

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS email_verified_at DATETIME NULL AFTER status,
    ADD COLUMN IF NOT EXISTS phone_verified_at DATETIME NULL AFTER email_verified_at,
    ADD COLUMN IF NOT EXISTS last_login_at DATETIME NULL AFTER phone_verified_at;

ALTER TABLE roles
    CHANGE COLUMN IF EXISTS create_at created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE user_sessions
    CHANGE COLUMN IF EXISTS expire_at expires_at DATETIME NOT NULL;
