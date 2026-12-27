import { Router } from "express";
import { productRouter } from "../modules/products";
import { authRouter } from "../modules/auth";

/**
 * Central API router.
 *
 * WHY: One place to mount all module routes. Keeps app.ts clean and makes
 * API versioning easy (e.g. mount this under /api/v1).
 */
export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => {
  res.json({ success: true, message: "OK", data: { status: "up" } });
});

apiRouter.use("/auth", authRouter);
apiRouter.use("/products", productRouter);
// Mount more modules here:
// apiRouter.use("/orders", orderRouter);
