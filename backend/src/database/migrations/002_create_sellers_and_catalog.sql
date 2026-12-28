-- ============================================================================
-- Migration 002: Marketplace seller + product catalog tables (MariaDB)
--
-- Workflow: ONE main marketplace, MANY sellers (Amazon / Flipkart style).
--   users (identity) ──< sellers (seller business profile, admin approval)
--   sellers ──< products ──< product_variants ──< seller_inventory
--   categories (tree), brands, options/option_values, product_images
--
-- Note: you had already created ONLY the 9 auth/RBAC tables, so these tables
--       do not exist yet — run this BEFORE seed 02.
-- Safe to re-run: uses CREATE TABLE IF NOT EXISTS.
--
-- PowerShell (from backend/):
--   Get-Content -Raw src/database/migrations/002_create_sellers_and_catalog.sql | mysql -u root commerceos
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Sellers — business/seller profile for a user (approved by admin)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sellers (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    user_id BIGINT UNSIGNED NOT NULL,

    store_name VARCHAR(150) NOT NULL,
    store_slug VARCHAR(170) NOT NULL,
    business_name VARCHAR(150) NOT NULL,

    business_email VARCHAR(255) NULL,
    business_phone VARCHAR(20) NULL,
    gst_number VARCHAR(20) NULL,
    pan_number VARCHAR(20) NULL,

    address_line_1 VARCHAR(255) NOT NULL,
    address_line_2 VARCHAR(255) NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20) NOT NULL,
    country_code CHAR(2) NOT NULL DEFAULT 'IN',

    status ENUM('pending', 'approved', 'rejected', 'suspended')
        NOT NULL DEFAULT 'pending',
    approved_at DATETIME NULL,
    approved_by BIGINT UNSIGNED NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY uq_sellers_user (user_id),
    UNIQUE KEY uq_sellers_store_slug (store_slug),
    UNIQUE KEY uq_sellers_gst (gst_number),
    INDEX idx_sellers_status (status),

    CONSTRAINT fk_sellers_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_sellers_approved_by
        FOREIGN KEY (approved_by) REFERENCES users(id)
        ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------------
-- 2. Categories — shared taxonomy with optional parent/child tree
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    parent_id BIGINT UNSIGNED NULL,
    name VARCHAR(120) NOT NULL,
    slug VARCHAR(150) NOT NULL,
    description VARCHAR(500) NULL,
    sort_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY uq_categories_slug (slug),
    INDEX idx_categories_parent (parent_id),
    INDEX idx_categories_active (is_active),

    CONSTRAINT fk_categories_parent
        FOREIGN KEY (parent_id) REFERENCES categories(id)
        ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------------
-- 3. Brands — shared brand list (products reference by brand_id)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS brands (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(120) NOT NULL,
    slug VARCHAR(150) NOT NULL,
    logo_url VARCHAR(1000) NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY uq_brands_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------------
-- 4. Products — listing owned by ONE seller (not organization/store)
--    details = flexible specs JSON, e.g.
--    {"ram":"8GB","storage":"128GB","color":"Black","warranty_months":12}
--    status lifecycle: draft -> pending_approval -> active (or rejected)
--                      active -> archived
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    seller_id BIGINT UNSIGNED NOT NULL,
    category_id BIGINT UNSIGNED NOT NULL,
    brand_id BIGINT UNSIGNED NULL,

    name VARCHAR(200) NOT NULL,
    slug VARCHAR(220) NOT NULL,
    description TEXT NULL,
    details JSON NULL,

    status ENUM('draft', 'pending_approval', 'active', 'rejected', 'archived')
        NOT NULL DEFAULT 'draft',
    published_at DATETIME NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    -- Per-seller slug uniqueness so two sellers can name items similarly
    UNIQUE KEY uq_products_seller_slug (seller_id, slug),
    KEY idx_products_seller_status (seller_id, status),
    KEY idx_products_category_status (category_id, status),
    KEY idx_products_brand (brand_id),
    KEY idx_products_status (status),

    CONSTRAINT fk_products_seller
        FOREIGN KEY (seller_id) REFERENCES sellers(id)
        ON DELETE RESTRICT,
    CONSTRAINT fk_products_category
        FOREIGN KEY (category_id) REFERENCES categories(id)
        ON DELETE RESTRICT,
    CONSTRAINT fk_products_brand
        FOREIGN KEY (brand_id) REFERENCES brands(id)
        ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------------
-- 5. Product Variants — price/SKU live here (even simple products get 1 variant)
--    seller_id is kept here so seller SKU uniqueness can be DB-enforced and
--    inventory/order queries don't need to join products every time.
--    App rule: variant.seller_id must always equal product.seller_id.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS product_variants (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    product_id BIGINT UNSIGNED NOT NULL,
    seller_id BIGINT UNSIGNED NOT NULL,

    title VARCHAR(150) NULL,                -- e.g. 'Black / 8GB'
    sku VARCHAR(100) NOT NULL,
    barcode VARCHAR(100) NULL,

    price DECIMAL(12,2) NOT NULL,
    compare_at_price DECIMAL(12,2) NULL,
    cost_price DECIMAL(12,2) NULL,

    status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY uq_variants_seller_sku (seller_id, sku),
    KEY idx_variants_product (product_id),
    KEY idx_variants_barcode (barcode),

    CONSTRAINT fk_variants_product
        FOREIGN KEY (product_id) REFERENCES products(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_variants_seller
        FOREIGN KEY (seller_id) REFERENCES sellers(id)
        ON DELETE RESTRICT,
    CONSTRAINT chk_variant_price_nonneg CHECK (price >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------------
-- 6-8. Options (Size/Color) -> Option Values -> Variant mapping
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS product_options (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(100) NOT NULL,             -- 'Color', 'Size', 'Storage'

    UNIQUE KEY uq_product_option (product_id, name),

    CONSTRAINT fk_option_product
        FOREIGN KEY (product_id) REFERENCES products(id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS product_option_values (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    option_id BIGINT UNSIGNED NOT NULL,
    value VARCHAR(100) NOT NULL,            -- 'Black', '128GB', 'M'

    UNIQUE KEY uq_option_value (option_id, value),

    CONSTRAINT fk_option_value_option
        FOREIGN KEY (option_id) REFERENCES product_options(id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS variant_option_values (
    variant_id BIGINT UNSIGNED NOT NULL,
    option_value_id BIGINT UNSIGNED NOT NULL,

    PRIMARY KEY (variant_id, option_value_id),
    INDEX idx_vov_option_value (option_value_id),

    CONSTRAINT fk_vov_variant
        FOREIGN KEY (variant_id) REFERENCES product_variants(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_vov_option_value
        FOREIGN KEY (option_value_id) REFERENCES product_option_values(id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------------
-- 9. Seller Inventory — stock per SELLER per VARIANT (replaces store_inventory)
--    available_qty = quantity_on_hand - reserved_quantity (compute in queries)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS seller_inventory (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    seller_id BIGINT UNSIGNED NOT NULL,
    variant_id BIGINT UNSIGNED NOT NULL,

    quantity_on_hand INT UNSIGNED NOT NULL DEFAULT 0,
    reserved_quantity INT UNSIGNED NOT NULL DEFAULT 0,
    reorder_level INT UNSIGNED NOT NULL DEFAULT 0,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY uq_seller_inventory_variant (seller_id, variant_id),
    KEY idx_seller_inventory_variant (variant_id),

    CONSTRAINT fk_seller_inventory_seller
        FOREIGN KEY (seller_id) REFERENCES sellers(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_seller_inventory_variant
        FOREIGN KEY (variant_id) REFERENCES product_variants(id)
        ON DELETE CASCADE,
    CONSTRAINT chk_reserved_lte_on_hand
        CHECK (reserved_quantity <= quantity_on_hand)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------------
-- 10. Product Images — gallery per product, optional variant-specific image
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS product_images (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    product_id BIGINT UNSIGNED NOT NULL,
    variant_id BIGINT UNSIGNED NULL,

    url VARCHAR(1000) NOT NULL,
    alt_text VARCHAR(255) NULL,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order INT NOT NULL DEFAULT 0,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    KEY idx_product_images_product (product_id, sort_order),
    KEY idx_product_images_variant (variant_id),

    CONSTRAINT fk_product_images_product
        FOREIGN KEY (product_id) REFERENCES products(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_product_images_variant
        FOREIGN KEY (variant_id) REFERENCES product_variants(id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
