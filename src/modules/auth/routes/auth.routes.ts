import { Router } from "express";
import { validateRequest } from "../../../middleware/validateRequest";
import { authController } from "../controllers/auth.controller";
import { registerSchema } from "../validations/auth.validation";

const router = Router();

// Register a user  ->  POST /api/v1/auth/signup
router.post("/signup", validateRequest(registerSchema), authController.registerUser);

export const authRoutes = router;
