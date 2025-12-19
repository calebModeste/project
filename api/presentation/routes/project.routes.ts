import express from "express";
import Joi from "joi";
import { ProjectController } from "../controllers/project.controller.js";
import { authenticateToken } from "../../infrastructure/middleware/auth.js";
import { validateRequest } from "../../infrastructure/middleware/validation.js";

const router = express.Router();
const projectController = new ProjectController();

// Validation schemas
const createProjectSchema = Joi.object({
  name: Joi.string().max(100).required(),
  description: Joi.string().max(500).allow(""),
  color: Joi.string().default("#6366f1"),
});

const updateProjectSchema = Joi.object({
  name: Joi.string().max(100).optional(),
  description: Joi.string().max(500).optional(),
  color: Joi.string().optional(),
  members: Joi.array().items(Joi.string()).optional(),
});

const addMemberSchema = Joi.object({
  userId: Joi.string().required(),
});

// Routes
router.post(
  "/",
  authenticateToken,
  validateRequest(createProjectSchema),
  projectController.createProject.bind(projectController)
);
router.get(
  "/",
  authenticateToken,
  projectController.getProjects.bind(projectController)
);
router.get(
  "/:id",
  authenticateToken,
  projectController.getProjectById.bind(projectController)
);
router.put(
  "/:id",
  authenticateToken,
  validateRequest(updateProjectSchema),
  projectController.updateProject.bind(projectController)
);
router.delete(
  "/:id",
  authenticateToken,
  projectController.deleteProject.bind(projectController)
);
router.post(
  "/:id/members",
  authenticateToken,
  validateRequest(addMemberSchema),
  projectController.addMember.bind(projectController)
);
router.delete(
  "/:id/members/:userId",
  authenticateToken,
  projectController.removeMember.bind(projectController)
);

export { router as projectRoutes };
