import express from "express";
import { AuthController } from "../controllers/auth.controller.js";
import { validateRequest } from "../../infrastructure/middleware/validation.js";
import { registerSchema, loginSchema } from "../validators/auth.validator.js";

const router = express.Router();
const authController = new AuthController();

// Routes
router.post(
  "/register",
  validateRequest(registerSchema),
  authController.register.bind(authController)
);
router.post(
  "/login",
  validateRequest(loginSchema),
  authController.login.bind(authController)
);

export { router as authRoutes };
