import { Response, NextFunction } from "express";
import { TaskService } from "../../application/services/task.service.js";
import { AuthRequest } from "../../infrastructure/middleware/auth.js";

const taskService = new TaskService();

export class TaskController {
  async createTask(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await taskService.createTask(req.body);

      if (result.success) {
        res.status(201).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      next(error);
    }
  }

  async getTasks(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const filters =
        req.user.role === "admin" ? {} : { assignee: req.user._id };

      if (req.query.projectId) {
        filters.project = req.query.projectId;
      }

      const result = await taskService.getTasks(filters);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getTasksByProject(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const filters = { project: req.params.projectId };

      if (req.user.role !== "admin") {
        filters.assignee = req.user._id;
      }

      const result = await taskService.getTasks(filters);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getTaskById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await taskService.getTaskById(req.params.id);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(404).json(result);
      }
    } catch (error) {
      next(error);
    }
  }

  async updateTask(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await taskService.updateTask(req.params.id, req.body);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(404).json(result);
      }
    } catch (error) {
      next(error);
    }
  }

  async deleteTask(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await taskService.deleteTask(req.params.id);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(404).json(result);
      }
    } catch (error) {
      next(error);
    }
  }
}
