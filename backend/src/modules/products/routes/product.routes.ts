import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { validateBody, validateParams, validateQuery } from "../../middleware/validateRequest";
import * as controller from "../controllers/product.controller";
import {
  createProductSchema,
  listProductsQuerySchema,
  productIdParamsSchema,
  updateProductSchema,
} from "../schemas/product.schema";

/**
 * Product routes.
 *
 * WHY routes are declarative: you can see the full contract of an endpoint
 * (auth, permissions, validation, handler) in one place.
 */
export const productRouter = Router();

productRouter.get(
  "/",
  validateQuery(listProductsQuerySchema),
  controller.listProducts,
);

productRouter.get(
  "/:id",
  validateParams(productIdParamsSchema),
  controller.getProduct,
);

productRouter.post(
  "/",
  authenticate,
  authorize("admin", "manager"),
  validateBody(createProductSchema),
  controller.createProduct,
);

productRouter.patch(
  "/:id",
  authenticate,
  authorize("admin", "manager"),
  validateParams(productIdParamsSchema),
  validateBody(updateProductSchema),
  controller.updateProduct,
);

productRouter.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  validateParams(productIdParamsSchema),
  controller.deleteProduct,
);
