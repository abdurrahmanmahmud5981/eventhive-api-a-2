import type { Request, Response } from "express";
import { sendResponse } from "../../../utils/sendResponse";
import { authService } from "../services/auth.service";


const registerUser = async (req: Request, res: Response) => {
  const result = await authService.registerUser(req.body);
  sendResponse(res, 201, "User registered successfully", result);
};

const loginUser = async (req: Request, res: Response) => {
  const result = await authService.loginUser(req.body);
  sendResponse(res, 200, "Login successful", result);
};

export const authController = { registerUser, loginUser };
