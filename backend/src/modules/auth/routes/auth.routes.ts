import { Router } from "express";
import { validateBody } from "../../middleware/validateRequest";
import * as controller from "../controllers/auth.controller";
import { loginSchema, refreshTokenSchema, registerSchema } from "../schemas/auth.schema";

export const authRouter = Router();

authRouter.post("/register", validateBody(registerSchema), controller.register);
authRouter.post("/login", validateBody(loginSchema), controller.login);
authRouter.post("/refresh", validateBody(refreshTokenSchema), controller.refresh);
