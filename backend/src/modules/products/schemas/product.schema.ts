import { z } from "zod";

/**
 * Validation schemas for the products module.
 *
 * WHY: Schemas are the single source of truth for request shape.
 * They protect the system at the boundary and give clear error messages.
 */
export const createProductSchema = z.object({
  name: z.string().min(2).max(200),
  slug: z.string().min(2).max(200).regex(/^[a-z0-9-]+$/, "Slug must be lowercase kebab-case"),
  description: z.string().max(5000).optional(),
  sku: z.string().min(1).max(100),
  price: z.number().positive(),
  currency: z.string().length(3).default("USD"),
  storeId: z.string().uuid(),
});

export const updateProductSchema = createProductSchema
  .partial()
  .omit({ storeId: true })
  .extend({
    isActive: z.boolean().optional(),
  });

export const productIdParamsSchema = z.object({
  id: z.string().uuid(),
});

export const listProductsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().trim().min(1).optional(),
  storeId: z.string().uuid().optional(),
});
