import type { Request, Response } from "express";
import { asyncHandler } from "../../../middleware/asyncHandler.js";
import { sendSuccess } from "../../../shared/responses/index.js";
import { authService } from "../services/auth.service.js";

export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.register(req.body);
  sendSuccess(res, { data: result, message: "Registered", statusCode: 201 });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const tokens = await authService.login(req.body);
  sendSuccess(res, { data: tokens, message: "Logged in" });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const tokens = await authService.refresh(req.body.refreshToken);
  sendSuccess(res, { data: tokens, message: "Token refreshed" });
});
