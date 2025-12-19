import express from "express";
import { UserController } from "../controllers/user.controller.js";
import { authenticateToken } from "../../infrastructure/middleware/auth.js";

const router = express.Router();
const userController = new UserController();

// Routes
router.get(
  "/",
  authenticateToken,
  userController.getAllUsers.bind(userController)
);
router.get(
  "/me",
  authenticateToken,
  userController.getCurrentUser.bind(userController)
);
router.put(
  "/me",
  authenticateToken,
  userController.updateCurrentUser.bind(userController)
);

export { router as userRoutes };
