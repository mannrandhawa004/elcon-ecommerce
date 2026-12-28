-- ============================================================================
-- Seed 01: Auth + RBAC essentials (roles, permissions, role_permissions,
--          users, user_roles). Does NOT touch sessions/tokens/addresses.
-- Target DB: MariaDB / MySQL
-- Safe to re-run: uses ON DUPLICATE KEY UPDATE and INSERT IGNORE (idempotent).
-- Note: no `USE <db>` here on purpose — the DB you pass on the command line
--       is used, so you never accidentally seed the wrong database.
--
-- Run from backend/ (PowerShell — `<` redirection does NOT work in PowerShell):
--   Get-Content -Raw src/database/seeds/01_seed_auth_rbac.sql | mysql -u root commerceos
-- Or inside the mysql client:
--   mysql -u root commerceos
--   source src/database/seeds/01_seed_auth_rbac.sql
-- ============================================================================

START TRANSACTION;

-- ----------------------------------------------------------------------------
-- 1. Roles (lookup values matched by name, so auto-increment IDs can differ)
-- ----------------------------------------------------------------------------
INSERT INTO roles (name, description)
VALUES
    ('customer',      'Default buyer role for registered users'),
    ('seller',        'Approved marketplace seller (assigned after seller approval)'),
    ('admin',         'Platform administrator with full permissions'),
    ('support_agent', 'Customer/support staff with read-only access')
ON DUPLICATE KEY UPDATE
    description = VALUES(description);

-- ----------------------------------------------------------------------------
-- 2. Permissions (scoped to Auth/RBAC, seller management, and product catalog)
-- Note: login/register/logout/reset-password endpoints do NOT need permissions.
-- ----------------------------------------------------------------------------
INSERT INTO permissions (permission_key, description)
VALUES
    -- Product catalog (seller + admin)
    ('products.view',       'View product listings in dashboard/tools'),
    ('products.create',     'Create a new product listing (assigned to seller_id)'),
    ('products.update',     'Update a product listing (ownership check required for sellers)'),
    ('products.delete',     'Delete/archive a product listing (ownership check required for sellers)'),
    ('products.publish',    'Approve, publish, or reject seller product listings (admin moderation)'),

    -- Catalog taxonomy
    ('categories.manage',   'Create, update, and delete categories'),
    ('brands.manage',       'Create, update, and delete brands'),

    -- Seller profile & seller applications
    ('sellers.apply',       'Apply to become a marketplace seller'),
    ('seller.profile.view', 'View own seller profile and store details'),
    ('seller.profile.update','Update own seller profile and store details'),

    -- Seller moderation (platform admin / support)
    ('sellers.view',        'View all sellers and applications'),
    ('sellers.approve',     'Approve or reject seller applications'),
    ('sellers.suspend',     'Suspend or reactivate seller accounts'),

    -- Users & RBAC administration
    ('users.view',          'View user accounts'),
    ('users.manage_status', 'Change user status (active, inactive, suspended)'),
    ('users.assign_roles',  'Assign or remove roles from users'),
    ('roles.view',          'View roles and permissions'),
    ('roles.manage',        'Create/update roles and assign permissions to roles')
ON DUPLICATE KEY UPDATE
    description = VALUES(description);

-- ----------------------------------------------------------------------------
-- 3. Role -> Permission mappings
-- ----------------------------------------------------------------------------
-- customer: browse + apply to become a seller
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.permission_key IN (
    'products.view',
    'sellers.apply'
)
WHERE r.name = 'customer';

-- seller: manage own catalog & seller profile (seller ALSO gets 'customer' role)
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.permission_key IN (
    'products.view',
    'products.create',
    'products.update',
    'products.delete',
    'seller.profile.view',
    'seller.profile.update'
)
WHERE r.name = 'seller';

-- support_agent: read-only operational visibility
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.permission_key IN (
    'products.view',
    'sellers.view',
    'users.view',
    'roles.view'
)
WHERE r.name = 'support_agent';

-- admin: gets every permission in the permissions table automatically
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'admin';

-- ----------------------------------------------------------------------------
-- 4. Demo/Development users (LOCAL DEV ONLY — remove/change for production!)
-- Passwords (bcrypt hashed below, salt rounds = 10):
--   admin@commerceos.local     -> Admin@123
--   seller@commerceos.local    -> Seller@123
--   customer@commerceos.local  -> Customer@123
-- ----------------------------------------------------------------------------
INSERT INTO users (name, email, phone, password_hash, status, email_verified_at)
VALUES
    (
        'Platform Admin',
        'admin@commerceos.local',
        '+919000000001',
        '$2b$10$aGWxWvWEzLjlT3m9hqG7aeGZGhgKCNHidXTyGvCnhJsNnzgSHy5ia',
        'active',
        NOW()
    ),
    (
        'Demo Seller',
        'seller@commerceos.local',
        '+919000000002',
        '$2b$10$PUgNYsVH1LDbp9pIfahKWebEP6lBV2UbI.U0qET1dtNI7Suuhqyjy',
        'active',
        NOW()
    ),
    (
        'Demo Customer',
        'customer@commerceos.local',
        '+919000000003',
        '$2b$10$YU39zf4/dg8j5b3/Yes3O.ecyQabo24.R54cP4dVZCdh7oGcpHcVK',
        'active',
        NOW()
    )
ON DUPLICATE KEY UPDATE
    -- Do not overwrite password_hash on re-run so local password changes survive.
    name = VALUES(name),
    status = VALUES(status);

-- ----------------------------------------------------------------------------
-- 5. User -> Role assignments
-- Admin   -> admin
-- Seller  -> seller + customer (sellers can also shop!)
-- Customer-> customer
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u
JOIN roles r ON r.name = 'admin'
WHERE u.email = 'admin@commerceos.local';

INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u
JOIN roles r ON r.name IN ('seller', 'customer')
WHERE u.email = 'seller@commerceos.local';

INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u
JOIN roles r ON r.name = 'customer'
WHERE u.email = 'customer@commerceos.local';

COMMIT;
