import express from "express";
import Joi from "joi";
import { AuthController } from "../controllers/auth.controller.js";
import { validateRequest } from "../../infrastructure/middleware/validation.js";

const router = express.Router();
const authController = new AuthController();

// Validation schemas
const registerSchema = Joi.object({
  username: Joi.string().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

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
