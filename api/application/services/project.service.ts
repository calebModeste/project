import { Project } from "../../domain/models/Project.js";
import { IProject } from "../../domain/models/Project.js";

export interface ProjectResponse {
  success: boolean;
  data?: any;
  error?: string;
}

export class ProjectService {
  async createProject(
    projectData: Partial<IProject>
  ): Promise<ProjectResponse> {
    try {
      const project = new Project(projectData);
      await project.save();

      const populatedProject = await Project.findById(project._id)
        .populate("owner", "username email")
        .populate("members", "username email");

      return {
        success: true,
        data: populatedProject,
      };
    } catch (error) {
      console.error("Create project error:", error);
      return {
        success: false,
        error: "Failed to create project",
      };
    }
  }

  async getProjects(filters: any = {}): Promise<ProjectResponse> {
    try {
      const query = Project.find(filters)
        .populate("owner", "username email")
        .populate("members", "username email")
        .sort({ createdAt: -1 });

      const projects = await query.exec();

      return {
        success: true,
        data: projects,
      };
    } catch (error) {
      console.error("Get projects error:", error);
      return {
        success: false,
        error: "Failed to fetch projects",
      };
    }
  }

  async getProjectById(projectId: string): Promise<ProjectResponse> {
    try {
      const project = await Project.findById(projectId)
        .populate("owner", "username email")
        .populate("members", "username email");

      if (!project) {
        return {
          success: false,
          error: "Project not found",
        };
      }

      return {
        success: true,
        data: project,
      };
    } catch (error) {
      console.error("Get project error:", error);
      return {
        success: false,
        error: "Failed to fetch project",
      };
    }
  }

  async updateProject(
    projectId: string,
    updateData: Partial<IProject>
  ): Promise<ProjectResponse> {
    try {
      const project = await Project.findByIdAndUpdate(projectId, updateData, {
        new: true,
        runValidators: true,
      })
        .populate("owner", "username email")
        .populate("members", "username email");

      if (!project) {
        return {
          success: false,
          error: "Project not found",
        };
      }

      return {
        success: true,
        data: project,
      };
    } catch (error) {
      console.error("Update project error:", error);
      return {
        success: false,
        error: "Failed to update project",
      };
    }
  }

  async deleteProject(projectId: string): Promise<ProjectResponse> {
    try {
      const project = await Project.findByIdAndDelete(projectId);

      if (!project) {
        return {
          success: false,
          error: "Project not found",
        };
      }

      return {
        success: true,
        data: { message: "Project deleted successfully" },
      };
    } catch (error) {
      console.error("Delete project error:", error);
      return {
        success: false,
        error: "Failed to delete project",
      };
    }
  }

  async addMember(projectId: string, userId: string): Promise<ProjectResponse> {
    try {
      const project = await Project.findById(projectId);

      if (!project) {
        return {
          success: false,
          error: "Project not found",
        };
      }

      if (project.members.includes(userId as any)) {
        return {
          success: false,
          error: "User is already a member",
        };
      }

      project.members.push(userId as any);
      await project.save();

      const populatedProject = await Project.findById(projectId)
        .populate("owner", "username email")
        .populate("members", "username email");

      return {
        success: true,
        data: populatedProject,
      };
    } catch (error) {
      console.error("Add member error:", error);
      return {
        success: false,
        error: "Failed to add member",
      };
    }
  }

  async removeMember(
    projectId: string,
    userId: string
  ): Promise<ProjectResponse> {
    try {
      const project = await Project.findById(projectId);

      if (!project) {
        return {
          success: false,
          error: "Project not found",
        };
      }

      project.members = project.members.filter(
        (member) => member.toString() !== userId
      );
      await project.save();

      const populatedProject = await Project.findById(projectId)
        .populate("owner", "username email")
        .populate("members", "username email");

      return {
        success: true,
        data: populatedProject,
      };
    } catch (error) {
      console.error("Remove member error:", error);
      return {
        success: false,
        error: "Failed to remove member",
      };
    }
  }

  async getProjectTasks(projectId: string): Promise<ProjectResponse> {
    try {
      const { Task } = await import("../../domain/models/Task.js");

      const tasks = await Task.find({ project: projectId })
        .populate("assignee", "username email")
        .populate("project", "name color")
        .sort({ createdAt: -1 });

      return {
        success: true,
        data: tasks,
      };
    } catch (error) {
      console.error("Get project tasks error:", error);
      return {
        success: false,
        error: "Failed to fetch project tasks",
      };
    }
  }
}
