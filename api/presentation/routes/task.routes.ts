import express from "express";
import { TaskController } from "../controllers/task.controller.js";
import { authenticateToken } from "../../infrastructure/middleware/auth.js";
import { validateRequest } from "../../infrastructure/middleware/validation.js";
import {
  createTaskSchema,
  updateTaskSchema,
} from "../validators/task.validator.js";

const router = express.Router();
const taskController = new TaskController();

// Routes
router.post(
  "/",
  authenticateToken,
  validateRequest(createTaskSchema),
  taskController.createTask.bind(taskController)
);
router.get(
  "/",
  authenticateToken,
  taskController.getTasks.bind(taskController)
);
router.get(
  "/project/:projectId",
  authenticateToken,
  taskController.getTasksByProject.bind(taskController)
);
router.get(
  "/:id",
  authenticateToken,
  taskController.getTaskById.bind(taskController)
);
router.put(
  "/:id",
  authenticateToken,
  validateRequest(updateTaskSchema),
  taskController.updateTask.bind(taskController)
);
router.delete(
  "/:id",
  authenticateToken,
  taskController.deleteTask.bind(taskController)
);

export { router as taskRoutes };
