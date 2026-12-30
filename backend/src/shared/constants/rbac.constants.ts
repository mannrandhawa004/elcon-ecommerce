/**
 * Canonical RBAC constants.
 *
 * WHY: Avoids string-typing typos like `'seller'` vs `'Seller'` across services
 * and guards, while keeping `PermissionKey` / `RoleName` open to DB rows.
 */

export const ROLE_NAMES = {
  CUSTOMER: "customer",
  SELLER: "seller",
  ADMIN: "admin",
  SUPPORT_AGENT: "support_agent",
} as const;

export const PERMISSIONS = {
  PRODUCTS_VIEW: "products.view",
  PRODUCTS_CREATE: "products.create",
  PRODUCTS_UPDATE: "products.update",
  PRODUCTS_DELETE: "products.delete",
  PRODUCTS_PUBLISH: "products.publish",

  CATEGORIES_MANAGE: "categories.manage",
  BRANDS_MANAGE: "brands.manage",

  SELLERS_APPLY: "sellers.apply",
  SELLER_PROFILE_VIEW: "seller.profile.view",
  SELLER_PROFILE_UPDATE: "seller.profile.update",

  SELLERS_VIEW: "sellers.view",
  SELLERS_APPROVE: "sellers.approve",
  SELLERS_SUSPEND: "sellers.suspend",

  USERS_VIEW: "users.view",
  USERS_MANAGE_STATUS: "users.manage_status",
  USERS_ASSIGN_ROLES: "users.assign_roles",

  ROLES_VIEW: "roles.view",
  ROLES_MANAGE: "roles.manage",
} as const;

export const USER_STATUSES = ["pending", "active", "inactive", "suspended"] as const;
