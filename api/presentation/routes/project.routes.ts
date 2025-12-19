import express from "express";
import { ProjectController } from "../controllers/project.controller.js";
import { authenticateToken } from "../../infrastructure/middleware/auth.js";
import { validateRequest } from "../../infrastructure/middleware/validation.js";
import {
  createProjectSchema,
  updateProjectSchema,
  addMemberSchema,
} from "../validators/project.validator.js";

const router = express.Router();
const projectController = new ProjectController();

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
router.get(
  "/:id/tasks",
  authenticateToken,
  projectController.getProjectTasks.bind(projectController)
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
