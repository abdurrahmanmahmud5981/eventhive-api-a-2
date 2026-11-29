import { Router } from "express";
import { validateRequest } from "../../../middleware/validateRequest";
import { authController } from "../controllers/auth.controller";
import { loginSchema, registerSchema } from "../validations/auth.validation";

const router = Router();

// Register a user  ->  POST /api/v1/auth/signup
router.post("/signup", validateRequest(registerSchema), authController.registerUser);

// Login a user  ->  POST /api/v1/auth/login
router.post("/login", validateRequest(loginSchema), authController.loginUser);

export const authRoutes = router;
