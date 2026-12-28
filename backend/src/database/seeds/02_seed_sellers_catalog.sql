-- ============================================================================
-- Seed 02: Sellers + Product Catalog essentials
--   sellers, categories, brands, products, product_variants,
--   product_options, product_option_values, variant_option_values,
--   seller_inventory, product_images
--
-- Prerequisites (run in order):
--   1. Migration 001 (only if your users/roles tables are the older version)
--   2. Seed 01 (auth + RBAC users & roles)
--   3. Migration 002 (creates the seller/catalog tables below if missing)
--
-- Safe to re-run (idempotent): ON DUPLICATE KEY UPDATE / INSERT IGNORE /
-- WHERE NOT EXISTS, and all FK ids are resolved by slug / email / sku lookups.
--
-- PowerShell (from backend/):
--   Get-Content -Raw src/database/seeds/02_seed_sellers_catalog.sql | mysql -u root commerceos
-- Or inside the mysql client:
--   source src/database/seeds/02_seed_sellers_catalog.sql
-- ============================================================================

START TRANSACTION;

-- ----------------------------------------------------------------------------
-- 1. Demo Seller Profile for seller@commerceos.local (already approved)
--    approved_by = admin@commerceos.local (nullable if admin not seeded yet)
-- ----------------------------------------------------------------------------
INSERT INTO sellers (
    user_id, store_name, store_slug, business_name,
    business_email, business_phone, gst_number, pan_number,
    address_line_1, address_line_2, city, state, postal_code, country_code,
    status, approved_at, approved_by
)
SELECT
    u.id,
    'TechZone Retail',
    'techzone-retail',
    'TechZone Retail Pvt Ltd',
    'seller@commerceos.local',
    '+919000000002',
    '29ABCDE1234F1Z5',
    'ABCDE1234F',
    '42 MG Road',
    'Indiranagar',
    'Bengaluru',
    'Karnataka',
    '560001',
    'IN',
    'approved',
    NOW(),
    a.id
FROM users u
LEFT JOIN users a ON a.email = 'admin@commerceos.local'
WHERE u.email = 'seller@commerceos.local'
ON DUPLICATE KEY UPDATE
    store_name = VALUES(store_name),
    business_name = VALUES(business_name),
    business_email = VALUES(business_email),
    business_phone = VALUES(business_phone),
    address_line_1 = VALUES(address_line_1),
    address_line_2 = VALUES(address_line_2),
    city = VALUES(city),
    state = VALUES(state),
    postal_code = VALUES(postal_code),
    status = VALUES(status),
    approved_at = COALESCE(sellers.approved_at, VALUES(approved_at));

-- ----------------------------------------------------------------------------
-- 2. Categories (top-level first, then children referencing parent by slug)
-- ----------------------------------------------------------------------------
INSERT INTO categories (parent_id, name, slug, sort_order, is_active)
VALUES
    (NULL, 'Electronics',    'electronics',   1, TRUE),
    (NULL, 'Fashion',        'fashion',       2, TRUE),
    (NULL, 'Home & Kitchen', 'home-kitchen',  3, TRUE)
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    sort_order = VALUES(sort_order),
    is_active = VALUES(is_active);

INSERT INTO categories (parent_id, name, slug, sort_order, is_active)
SELECT p.id, x.name, x.slug, x.sort_order, TRUE
FROM (
    SELECT 'electronics' AS parent_slug, 'Mobiles' AS name, 'mobiles' AS slug, 1 AS sort_order
    UNION ALL SELECT 'electronics', 'Audio', 'audio', 2
    UNION ALL SELECT 'fashion', 'Men''s T-Shirts', 'mens-t-shirts', 1
) x
INNER JOIN categories p ON p.slug = x.parent_slug
ON DUPLICATE KEY UPDATE
    parent_id = VALUES(parent_id),
    name = VALUES(name),
    sort_order = VALUES(sort_order),
    is_active = VALUES(is_active);

-- ----------------------------------------------------------------------------
-- 3. Brands
-- ----------------------------------------------------------------------------
INSERT INTO brands (name, slug, is_active)
VALUES
    ('Samsung', 'samsung', TRUE),
    ('boAt',    'boat',    TRUE),
    ('Puma',    'puma',    TRUE)
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    is_active = VALUES(is_active);

-- ----------------------------------------------------------------------------
-- 4. Products (owned by demo seller, pre-approved 'active' so they show on site)
--    details uses MariaDB JSON_OBJECT / JSON_ARRAY.
-- ----------------------------------------------------------------------------
INSERT INTO products (
    seller_id, category_id, brand_id, name, slug, description, details, status, published_at
)
SELECT
    s.id, c.id, b.id, x.name, x.slug, x.description, x.details, 'active', NOW()
FROM sellers s
INNER JOIN (
    SELECT
        'mobiles' AS category_slug,
        'samsung' AS brand_slug,
        'Samsung Galaxy S23 5G' AS name,
        'samsung-galaxy-s23-5g' AS slug,
        'Samsung Galaxy S23 5G smartphone with Dynamic AMOLED 2X display and 50MP camera.' AS description,
        JSON_OBJECT(
            'ram_options', JSON_ARRAY('8GB'),
            'storage_options', JSON_ARRAY('128GB', '256GB'),
            'display', '6.1 inch Dynamic AMOLED 2X',
            'battery_mah', 3900,
            'warranty_months', 12
        ) AS details
    UNION ALL
    SELECT
        'audio',
        'boat',
        'boAt Airdopes 141 TWS Earbuds',
        'boat-airdopes-141',
        'True wireless earbuds with ENx tech, 42 hours playback and IPX4 water resistance.',
        JSON_OBJECT(
            'bluetooth_version', '5.3',
            'playback_hours', 42,
            'water_resistance', 'IPX4',
            'warranty_months', 12
        )
    UNION ALL
    SELECT
        'mens-t-shirts',
        'puma',
        'Puma Men''s Essentials Cotton T-Shirt',
        'puma-mens-essentials-tshirt',
        'Regular fit crew-neck t-shirt made from soft combed cotton.',
        JSON_OBJECT(
            'material', '100% cotton',
            'fit', 'regular',
            'sleeve', 'short sleeve',
            'sizes', JSON_ARRAY('M', 'L', 'XL')
        )
) x
INNER JOIN categories c ON c.slug = x.category_slug
LEFT JOIN brands b ON b.slug = x.brand_slug
WHERE s.store_slug = 'techzone-retail'
ON DUPLICATE KEY UPDATE
    category_id = VALUES(category_id),
    brand_id = VALUES(brand_id),
    name = VALUES(name),
    description = VALUES(description),
    details = VALUES(details),
    status = VALUES(status),
    published_at = COALESCE(products.published_at, VALUES(published_at));

-- ----------------------------------------------------------------------------
-- 5. Product Variants (SKU is unique per seller)
-- ----------------------------------------------------------------------------
INSERT INTO product_variants (
    product_id, seller_id, title, sku, barcode,
    price, compare_at_price, cost_price, status
)
SELECT
    p.id, s.id, x.title, x.sku, x.barcode,
    x.price, x.compare_at_price, x.cost_price, 'active'
FROM sellers s
INNER JOIN (
    SELECT 'samsung-galaxy-s23-5g' AS product_slug, 'Phantom Black / 128GB' AS title, 'TZ-S23-128-BLK' AS sku, '8806090000001' AS barcode, 54999.00 AS price, 74999.00 AS compare_at_price, 48000.00 AS cost_price
    UNION ALL SELECT 'samsung-galaxy-s23-5g', 'Cream / 256GB',        'TZ-S23-256-CRM',  '8806090000002', 59999.00, 79999.00, 52500.00
    UNION ALL SELECT 'boat-airdopes-141',   'Black',                  'TZ-AD141-BLK',    '8908000000001',  1299.00,  2990.00,   850.00
    UNION ALL SELECT 'boat-airdopes-141',   'White',                  'TZ-AD141-WHT',    '8908000000002',  1349.00,  2990.00,   870.00
    UNION ALL SELECT 'puma-mens-essentials-tshirt', 'Black / M',     'TZ-PMTEE-BLK-M',  '4060000000001',   699.00,  1499.00,   400.00
    UNION ALL SELECT 'puma-mens-essentials-tshirt', 'Black / L',     'TZ-PMTEE-BLK-L',  '4060000000002',   699.00,  1499.00,   400.00
    UNION ALL SELECT 'puma-mens-essentials-tshirt', 'Navy / XL',     'TZ-PMTEE-NVY-XL', '4060000000003',   749.00,  1499.00,   420.00
) x ON 1 = 1
INNER JOIN products p ON p.slug = x.product_slug AND p.seller_id = s.id
WHERE s.store_slug = 'techzone-retail'
ON DUPLICATE KEY UPDATE
    product_id = VALUES(product_id),
    title = VALUES(title),
    barcode = VALUES(barcode),
    price = VALUES(price),
    compare_at_price = VALUES(compare_at_price),
    cost_price = VALUES(cost_price),
    status = VALUES(status);

-- ----------------------------------------------------------------------------
-- 6. Product Options (e.g. Color, Storage, Size per product)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO product_options (product_id, name)
SELECT p.id, x.opt_name
FROM sellers s
INNER JOIN products p ON p.seller_id = s.id
INNER JOIN (
    SELECT 'samsung-galaxy-s23-5g' AS product_slug, 'Color' AS opt_name
    UNION ALL SELECT 'samsung-galaxy-s23-5g', 'Storage'
    UNION ALL SELECT 'boat-airdopes-141', 'Color'
    UNION ALL SELECT 'puma-mens-essentials-tshirt', 'Color'
    UNION ALL SELECT 'puma-mens-essentials-tshirt', 'Size'
) x ON x.product_slug = p.slug
WHERE s.store_slug = 'techzone-retail';

-- ----------------------------------------------------------------------------
-- 7. Product Option Values
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO product_option_values (option_id, value)
SELECT o.id, x.opt_value
FROM sellers s
INNER JOIN products p ON p.seller_id = s.id
INNER JOIN product_options o ON o.product_id = p.id
INNER JOIN (
    SELECT 'samsung-galaxy-s23-5g' AS product_slug, 'Color' AS opt_name, 'Phantom Black' AS opt_value
    UNION ALL SELECT 'samsung-galaxy-s23-5g', 'Color', 'Cream'
    UNION ALL SELECT 'samsung-galaxy-s23-5g', 'Storage', '128GB'
    UNION ALL SELECT 'samsung-galaxy-s23-5g', 'Storage', '256GB'
    UNION ALL SELECT 'boat-airdopes-141', 'Color', 'Black'
    UNION ALL SELECT 'boat-airdopes-141', 'Color', 'White'
    UNION ALL SELECT 'puma-mens-essentials-tshirt', 'Color', 'Black'
    UNION ALL SELECT 'puma-mens-essentials-tshirt', 'Color', 'Navy'
    UNION ALL SELECT 'puma-mens-essentials-tshirt', 'Size', 'M'
    UNION ALL SELECT 'puma-mens-essentials-tshirt', 'Size', 'L'
    UNION ALL SELECT 'puma-mens-essentials-tshirt', 'Size', 'XL'
) x ON x.product_slug = p.slug AND x.opt_name = o.name
WHERE s.store_slug = 'techzone-retail';

-- ----------------------------------------------------------------------------
-- 8. Variant <-> Option Value links (which values make up each SKU)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO variant_option_values (variant_id, option_value_id)
SELECT v.id, pov.id
FROM sellers s
INNER JOIN product_variants v ON v.seller_id = s.id
INNER JOIN products p ON p.id = v.product_id
INNER JOIN (
    SELECT 'TZ-S23-128-BLK' AS sku, 'Color' AS opt_name, 'Phantom Black' AS opt_value
    UNION ALL SELECT 'TZ-S23-128-BLK', 'Storage', '128GB'
    UNION ALL SELECT 'TZ-S23-256-CRM', 'Color', 'Cream'
    UNION ALL SELECT 'TZ-S23-256-CRM', 'Storage', '256GB'
    UNION ALL SELECT 'TZ-AD141-BLK', 'Color', 'Black'
    UNION ALL SELECT 'TZ-AD141-WHT', 'Color', 'White'
    UNION ALL SELECT 'TZ-PMTEE-BLK-M', 'Color', 'Black'
    UNION ALL SELECT 'TZ-PMTEE-BLK-M', 'Size', 'M'
    UNION ALL SELECT 'TZ-PMTEE-BLK-L', 'Color', 'Black'
    UNION ALL SELECT 'TZ-PMTEE-BLK-L', 'Size', 'L'
    UNION ALL SELECT 'TZ-PMTEE-NVY-XL', 'Color', 'Navy'
    UNION ALL SELECT 'TZ-PMTEE-NVY-XL', 'Size', 'XL'
) x ON x.sku = v.sku
INNER JOIN product_options o ON o.product_id = p.id AND o.name = x.opt_name
INNER JOIN product_option_values pov ON pov.option_id = o.id AND pov.value = x.opt_value
WHERE s.store_slug = 'techzone-retail';

-- ----------------------------------------------------------------------------
-- 9. Seller Inventory (stock per seller per variant)
--    Note: re-running resets demo quantity_on_hand to the seed baseline.
-- ----------------------------------------------------------------------------
INSERT INTO seller_inventory (
    seller_id, variant_id, quantity_on_hand, reserved_quantity, reorder_level
)
SELECT v.seller_id, v.id, x.qty, 0, x.reorder_level
FROM sellers s
INNER JOIN product_variants v ON v.seller_id = s.id
INNER JOIN (
    SELECT 'TZ-S23-128-BLK' AS sku, 50 AS qty, 5 AS reorder_level
    UNION ALL SELECT 'TZ-S23-256-CRM', 30, 5
    UNION ALL SELECT 'TZ-AD141-BLK', 120, 15
    UNION ALL SELECT 'TZ-AD141-WHT', 80, 15
    UNION ALL SELECT 'TZ-PMTEE-BLK-M', 60, 10
    UNION ALL SELECT 'TZ-PMTEE-BLK-L', 45, 10
    UNION ALL SELECT 'TZ-PMTEE-NVY-XL', 0, 10   -- demo out-of-stock variant!
) x ON x.sku = v.sku
WHERE s.store_slug = 'techzone-retail'
ON DUPLICATE KEY UPDATE
    quantity_on_hand = VALUES(quantity_on_hand),
    reorder_level = VALUES(reorder_level);

-- ----------------------------------------------------------------------------
-- 10. Product Images (placeholder images — replace with real CDN URLs later)
-- ----------------------------------------------------------------------------
INSERT INTO product_images (product_id, url, alt_text, is_primary, sort_order)
SELECT p.id, x.url, x.alt_text, x.is_primary, x.sort_order
FROM sellers s
INNER JOIN products p ON p.seller_id = s.id
INNER JOIN (
    SELECT 'samsung-galaxy-s23-5g' AS product_slug, 'https://placehold.co/800x800?text=Galaxy+S23+Black' AS url, 'Samsung Galaxy S23 5G Phantom Black' AS alt_text, TRUE AS is_primary, 0 AS sort_order
    UNION ALL SELECT 'samsung-galaxy-s23-5g', 'https://placehold.co/800x800?text=Galaxy+S23+Cream', 'Samsung Galaxy S23 5G Cream', FALSE, 1
    UNION ALL SELECT 'boat-airdopes-141', 'https://placehold.co/800x800?text=boAt+Airdopes+141', 'boAt Airdopes 141', TRUE, 0
    UNION ALL SELECT 'puma-mens-essentials-tshirt', 'https://placehold.co/800x800?text=Puma+Essentials+Tee', 'Puma Men''s Essentials T-Shirt', TRUE, 0
) x ON x.product_slug = p.slug
WHERE s.store_slug = 'techzone-retail'
  AND NOT EXISTS (
      SELECT 1 FROM product_images pi
      WHERE pi.product_id = p.id AND pi.url = x.url
  );

COMMIT;
