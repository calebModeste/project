import express from "express";
import Joi from "joi";
import { TaskController } from "../controllers/task.controller.js";
import { authenticateToken } from "../../infrastructure/middleware/auth.js";
import { validateRequest } from "../../infrastructure/middleware/validation.js";

const router = express.Router();
const taskController = new TaskController();

// Validation schemas
const createTaskSchema = Joi.object({
  title: Joi.string().max(200).required(),
  description: Joi.string().max(1000).allow(""),
  status: Joi.string().valid("todo", "in-progress", "done").default("todo"),
  priority: Joi.string().valid("low", "medium", "high").default("medium"),
  assignee: Joi.string().required(),
  project: Joi.string().required(),
  dueDate: Joi.date().optional(),
  tags: Joi.array().items(Joi.string()).default([]),
});

const updateTaskSchema = Joi.object({
  title: Joi.string().max(200).optional(),
  description: Joi.string().max(1000).optional(),
  status: Joi.string().valid("todo", "in-progress", "done").optional(),
  priority: Joi.string().valid("low", "medium", "high").optional(),
  assignee: Joi.string().optional(),
  project: Joi.string().optional(),
  dueDate: Joi.date().optional(),
  tags: Joi.array().items(Joi.string()).optional(),
});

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
