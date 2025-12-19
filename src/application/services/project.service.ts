import { apiClient } from "../../infrastructure/api/apiClient.js";

export interface Project {
  _id: string;
  name: string;
  description: string;
  color: string;
  owner: any;
  members: any[];
  createdAt: string;
  updatedAt: string;
}

export const projectService = {
  async getProjects(): Promise<Project[]> {
    try {
      const response = await apiClient.get<{
        success: boolean;
        data?: Project[];
        error?: string;
      }>("/projects");
      return response.data.success ? response.data.data || [] : [];
    } catch (error) {
      console.error("Error fetching projects:", error);
      return [];
    }
  },

  async getProjectById(projectId: string): Promise<Project | null> {
    try {
      const response = await apiClient.get<{
        success: boolean;
        data?: Project;
        error?: string;
      }>(`/projects/${projectId}`);
      return response.data.success ? response.data.data || null : null;
    } catch (error) {
      console.error("Error fetching project:", error);
      return null;
    }
  },

  async createProject(
    projectData: Omit<
      Project,
      "_id" | "createdAt" | "updatedAt" | "owner" | "members"
    >
  ): Promise<Project | null> {
    try {
      console.log("Creating project with data:", projectData);
      const response = await apiClient.post<{
        success: boolean;
        data?: Project;
        error?: string;
      }>("/projects", projectData);
      console.log("Create project response:", response.data);
      return response.data.success ? response.data.data || null : null;
    } catch (error) {
      console.error("Error creating project:", error);
      return null;
    }
  },

  async updateProject(
    projectId: string,
    projectData: Partial<Project>
  ): Promise<Project | null> {
    try {
      const response = await apiClient.put<{
        success: boolean;
        data?: Project;
        error?: string;
      }>(`/projects/${projectId}`, projectData);
      return response.data.success ? response.data.data || null : null;
    } catch (error) {
      console.error("Error updating project:", error);
      return null;
    }
  },

  async deleteProject(projectId: string): Promise<boolean> {
    try {
      const response = await apiClient.delete<{
        success: boolean;
        error?: string;
      }>(`/projects/${projectId}`);
      return response.data.success;
    } catch (error) {
      console.error("Error deleting project:", error);
      return false;
    }
  },

  async addMember(projectId: string, userId: string): Promise<Project | null> {
    try {
      const response = await apiClient.post<{
        success: boolean;
        data?: Project;
        error?: string;
      }>(`/projects/${projectId}/members`, { userId });
      return response.data.success ? response.data.data || null : null;
    } catch (error) {
      console.error("Error adding member:", error);
      return null;
    }
  },

  async removeMember(
    projectId: string,
    userId: string
  ): Promise<Project | null> {
    try {
      const response = await apiClient.delete<{
        success: boolean;
        data?: Project;
        error?: string;
      }>(`/projects/${projectId}/members/${userId}`);
      return response.data.success ? response.data.data || null : null;
    } catch (error) {
      console.error("Error removing member:", error);
      return null;
    }
  },

  async getProjectTasks(projectId: string): Promise<Task[]> {
    try {
      const response = await apiClient.get<{
        success: boolean;
        data?: Task[];
        error?: string;
      }>(`/projects/${projectId}/tasks`);
      return response.data.success ? response.data.data || [] : [];
    } catch (error) {
      console.error("Error getting project tasks:", error);
      return [];
    }
  },
};
