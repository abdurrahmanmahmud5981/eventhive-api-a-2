import type { Request, Response } from "express";
import { sendResponse } from "../../../utils/sendResponse";
import { authService } from "../services/auth.service";

// No try/catch needed: Express 5 forwards async errors to the global error handler.
const registerUser = async (req: Request, res: Response) => {
  const result = await authService.registerUser(req.body);
  sendResponse(res, 201, "User registered successfully", result);
};

export const authController = { registerUser };
