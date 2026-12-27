/**
 * Product domain types / DTOs.
 *
 * WHY: Keep types close to the module. Services/controllers use these instead
 * of passing raw `any` objects around.
 */
export interface Product {
  id: string;
  orgId: string;
  storeId: string;
  name: string;
  slug: string;
  description?: string | null;
  sku: string;
  price: number;
  currency: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProductInput {
  orgId: string;
  storeId: string;
  name: string;
  slug: string;
  description?: string;
  sku: string;
  price: number;
  currency?: string;
}

export interface UpdateProductInput {
  name?: string;
  slug?: string;
  description?: string | null;
  price?: number;
  isActive?: boolean;
}

export interface ProductListQuery {
  page: number;
  limit: number;
  search?: string;
  storeId?: string;
}
