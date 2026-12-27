import type { CreateProductInput, Product, ProductListQuery, UpdateProductInput } from "../types/product.types.js";

/**
 * Repository = data access layer.
 *
 * RULES:
 * - Only DB queries here. No business decisions.
 * - Return domain objects / records. Don't know about HTTP.
 * - This makes it easy to swap ORM or mock in tests.
 */
export class ProductRepository {
  async findMany(query: ProductListQuery): Promise<{ items: Product[]; total: number }> {
    // TODO: replace with real DB query.
    // Example (Prisma):
    // const where = { storeId: query.storeId, name: query.search ? { contains: query.search, mode: "insensitive" } : undefined };
    // const [items, total] = await Promise.all([
    //   db.product.findMany({ where, skip: (query.page - 1) * query.limit, take: query.limit, orderBy: { createdAt: "desc" } }),
    //   db.product.count({ where }),
    // ]);
    // return { items, total };
    void query;
    return { items: [], total: 0 };
  }

  async findById(id: string): Promise<Product | null> {
    // TODO: db.product.findUnique({ where: { id } })
    void id;
    return null;
  }

  async findBySku(orgId: string, sku: string): Promise<Product | null> {
    // TODO: enforce SKU uniqueness per org/store in DB too (unique index).
    void orgId;
    void sku;
    return null;
  }

  async create(input: CreateProductInput): Promise<Product> {
    // TODO: db.product.create({ data: input })
    const now = new Date();
    return {
      id: crypto.randomUUID(),
      ...input,
      description: input.description ?? null,
      currency: input.currency ?? "USD",
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };
  }

  async update(id: string, input: UpdateProductInput): Promise<Product> {
    // TODO: db.product.update({ where: { id }, data: input })
    void id;
    void input;
    throw new Error("Not implemented");
  }

  async delete(id: string): Promise<void> {
    // TODO: soft-delete is usually safer for production than hard delete.
    // db.product.update({ where: { id }, data: { deletedAt: new Date(), isActive: false } })
    void id;
  }
}

export const productRepository = new ProductRepository();
