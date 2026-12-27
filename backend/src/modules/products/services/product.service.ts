import { ConflictError, NotFoundError } from "../../../shared/errors/index.js";
import { productRepository, ProductRepository } from "../repositories/product.repository.js";
import type { CreateProductInput, ProductListQuery, UpdateProductInput } from "../types/product.types.js";

/**
 * Service = business logic layer.
 *
 * RULES:
 * - Orchestrates use-cases (validation beyond shape, permissions context,
 *   transactions, calling other services, emitting events).
 * - No req/res here. No HTTP concepts.
 * - Throws typed AppErrors for expected failures.
 */
export class ProductService {
  constructor(private readonly repo: ProductRepository) {}

  async listProducts(query: ProductListQuery) {
    const { items, total } = await this.repo.findMany(query);
    return {
      items,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit) || 1,
      },
    };
  }

  async getProductById(id: string) {
    const product = await this.repo.findById(id);
    if (!product) throw new NotFoundError("Product not found");
    return product;
  }

  async createProduct(input: CreateProductInput) {
    // Business rule: SKU must be unique within the org.
    const existing = await this.repo.findBySku(input.orgId, input.sku);
    if (existing) {
      throw new ConflictError("A product with this SKU already exists");
    }

    const product = await this.repo.create(input);

    // Example: emit domain event for search indexing / analytics / cache invalidation.
    // eventBus.emit("product.created", { productId: product.id, orgId: product.orgId });

    return product;
  }

  async updateProduct(id: string, input: UpdateProductInput) {
    await this.getProductById(id); // ensures 404 if missing
    return this.repo.update(id, input);
  }

  async deleteProduct(id: string) {
    await this.getProductById(id);
    await this.repo.delete(id);
  }
}

// Simple singleton for wiring. In larger apps use a DI container.
export const productService = new ProductService(productRepository);
