import { Response, NextFunction } from "express";
import { ProjectService } from "../../application/services/project.service.js";
import { AuthRequest } from "../../infrastructure/middleware/auth.js";

const projectService = new ProjectService();

export class ProjectController {
  async createProject(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const projectData = {
        ...req.body,
        owner: req.user._id,
        members: [req.user._id],
      };

      const result = await projectService.createProject(projectData);

      if (result.success) {
        res.status(201).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      next(error);
    }
  }

  async getProjects(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const filters = {
        $or: [{ owner: req.user._id }, { members: req.user._id }],
      };

      const result = await projectService.getProjects(filters);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getProjectById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await projectService.getProjectById(req.params.id);

      if (result.success) {
        const project = result.data;
        const hasAccess =
          project.owner._id.toString() === req.user._id.toString() ||
          project.members.some(
            (member: any) => member._id.toString() === req.user._id.toString()
          );

        if (!hasAccess) {
          return res.status(403).json({ error: "Access denied" });
        }

        res.status(200).json(result);
      } else {
        res.status(404).json(result);
      }
    } catch (error) {
      next(error);
    }
  }

  async getProjectTasks(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const projectResult = await projectService.getProjectById(req.params.id);

      if (!projectResult.success) {
        return res.status(404).json(projectResult);
      }

      const project = projectResult.data;
      const hasAccess =
        project.owner._id.toString() === req.user._id.toString() ||
        project.members.some(
          (member: any) => member._id.toString() === req.user._id.toString()
        );

      if (!hasAccess) {
        return res.status(403).json({ error: "Access denied" });
      }

      const result = await projectService.getProjectTasks(req.params.id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async updateProject(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const projectResult = await projectService.getProjectById(req.params.id);

      if (!projectResult.success) {
        return res.status(404).json(projectResult);
      }

      const project = projectResult.data;
      if (project.owner._id.toString() !== req.user._id.toString()) {
        return res.status(403).json({ error: "Only project owner can update" });
      }

      const result = await projectService.updateProject(
        req.params.id,
        req.body
      );

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(404).json(result);
      }
    } catch (error) {
      next(error);
    }
  }

  async deleteProject(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const projectResult = await projectService.getProjectById(req.params.id);

      if (!projectResult.success) {
        return res.status(404).json(projectResult);
      }

      const project = projectResult.data;
      if (project.owner._id.toString() !== req.user._id.toString()) {
        return res.status(403).json({ error: "Only project owner can delete" });
      }

      const result = await projectService.deleteProject(req.params.id);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(404).json(result);
      }
    } catch (error) {
      next(error);
    }
  }

  async addMember(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const projectResult = await projectService.getProjectById(req.params.id);

      if (!projectResult.success) {
        return res.status(404).json(projectResult);
      }

      const project = projectResult.data;
      if (project.owner._id.toString() !== req.user._id.toString()) {
        return res
          .status(403)
          .json({ error: "Only project owner can add members" });
      }

      const result = await projectService.addMember(
        req.params.id,
        req.body.userId
      );

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      next(error);
    }
  }

  async removeMember(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const projectResult = await projectService.getProjectById(req.params.id);

      if (!projectResult.success) {
        return res.status(404).json(projectResult);
      }

      const project = projectResult.data;
      if (project.owner._id.toString() !== req.user._id.toString()) {
        return res
          .status(403)
          .json({ error: "Only project owner can remove members" });
      }

      const result = await projectService.removeMember(
        req.params.id,
        req.params.userId
      );

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      next(error);
    }
  }
}
