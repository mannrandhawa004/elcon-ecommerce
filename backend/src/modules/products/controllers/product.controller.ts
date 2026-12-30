import type { Request, Response } from "express";
import { asyncHandler } from "../../../middleware/asyncHandler.js";
import { sendSuccess } from "../../../shared/responses/index.js";
import { BadRequestError } from "../../../shared/errors/index.js";
import { productService } from "../services/product.service.js";

/**
 * Controller = HTTP layer.
 *
 * RULES:
 * - Read/shape HTTP input, call service, send HTTP response.
 * - No business logic. No direct DB calls.
 * - Keep it thin so it's easy to reason about.
 */
export const listProducts = asyncHandler(async (req: Request, res: Response) => {
  // query is already validated by middleware
  const result = await productService.listProducts(req.query as any);
  sendSuccess(res, { data: result.items, meta: result.meta });
});

export const getProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await productService.getProductById(req.params.id);
  sendSuccess(res, { data: product });
});

export const createProduct = asyncHandler(async (req: Request, res: Response) => {
  // Legacy multi-store scaffold: orgId no longer exists on users/req.user.
  // Products module will be wired to seller_id in its own migration phase.
  throw new BadRequestError("Products module is pending migration to marketplace sellerId");
});

export const updateProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await productService.updateProduct(req.params.id, req.body);
  sendSuccess(res, { data: product, message: "Product updated" });
});

export const deleteProduct = asyncHandler(async (req: Request, res: Response) => {
  await productService.deleteProduct(req.params.id);
  sendSuccess(res, { data: null, message: "Product deleted" });
});
