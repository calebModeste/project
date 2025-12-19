import { apiClient, ApiResponse } from "../../infrastructure/api/apiClient.js";

export interface Task {
  _id: string;
  title: string;
  description: string;
  status: "todo" | "in-progress" | "done";
  priority: "low" | "medium" | "high";
  assignee: {
    _id: string;
    username: string;
    email: string;
  };
  project: {
    _id: string;
    name: string;
    color: string;
  };
  dueDate?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export const taskService = {
  async getTasks(): Promise<Task[]> {
    try {
      const response = await apiClient.get<{
        success: boolean;
        data?: Task[];
        error?: string;
      }>("/tasks");
      return response.data.success ? response.data.data || [] : [];
    } catch (error) {
      console.error("Error fetching tasks:", error);
      return [];
    }
  },

  async createTask(
    taskData: Omit<Task, "_id" | "createdAt" | "updatedAt">
  ): Promise<Task | null> {
    try {
      console.log("Creating task with data:", taskData);
      const response = await apiClient.post<{
        success: boolean;
        data?: Task;
        error?: string;
      }>(`/tasks`, taskData);
      console.log("Create task response:", response.data);
      return response.data.success ? response.data.data : null;
    } catch (error) {
      console.error("Error creating task:", error);
      return null;
    }
  },

  async updateTask(
    taskId: string,
    taskData: Partial<Task>
  ): Promise<Task | null> {
    try {
      console.log("Updating task:", taskId, "with data:", taskData);
      const response = await apiClient.put<{
        success: boolean;
        data?: Task;
        error?: string;
      }>(`/tasks/${taskId}`, taskData);
      console.log("Update task response:", response.data);
      return response.data.success ? response.data.data : null;
    } catch (error) {
      console.error("Error updating task:", error);
      return null;
    }
  },

  async deleteTask(taskId: string): Promise<boolean> {
    try {
      console.log("Calling delete API for task:", taskId);
      const response = await apiClient.delete<{
        success: boolean;
        data?: any;
        error?: string;
      }>(`/tasks/${taskId}`);
      console.log("Delete API response:", response.data);
      return response.data.success;
    } catch (error) {
      console.error("Error deleting task:", error);
      return false;
    }
  },

  async getTasksByProject(projectId: string): Promise<Task[]> {
    try {
      const response = await apiClient.get<{
        success: boolean;
        data?: Task[];
        error?: string;
      }>(`/tasks/project/${projectId}`);
      return response.data.success ? response.data.data || [] : [];
    } catch (error) {
      console.error("Error fetching tasks by project:", error);
      return [];
    }
  },
};
