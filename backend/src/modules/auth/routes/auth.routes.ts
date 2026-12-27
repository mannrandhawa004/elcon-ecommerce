import { Router } from "express";
import { validateBody } from "../../../middleware/validateRequest.js";
import * as controller from "../controllers/auth.controller.js";
import { loginSchema, refreshTokenSchema, registerSchema } from "../schemas/auth.schema.js";

export const authRouter = Router();

authRouter.post("/register", validateBody(registerSchema), controller.register);
authRouter.post("/login", validateBody(loginSchema), controller.login);
authRouter.post("/refresh", validateBody(refreshTokenSchema), controller.refresh);
