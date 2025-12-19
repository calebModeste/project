import { apiClient } from '../../infrastructure/api/apiClient.js';

export interface Project {
  _id: string;
  name: string;
  description: string;
  color: string;
  owner: string;
  members: string[];
  createdAt: string;
  updatedAt: string;
}

export const projectService = {
  async getProjects(): Promise<Project[]> {
    try {
      const response = await apiClient.get<{success: boolean; data?: Project[]; error?: string}>('/projects');
      return response.data.success ? response.data.data || [] : [];
    } catch (error) {
      console.error('Error fetching projects:', error);
      return [];
    }
  },

  async createProject(projectData: Omit<Project, '_id' | 'createdAt' | 'updatedAt' | 'owner' | 'members'>): Promise<Project | null> {
    try {
      console.log('Creating project with data:', projectData);
      const response = await apiClient.post<{success: boolean; data?: Project; error?: string}>('/projects', projectData);
      console.log('Create project response:', response.data);
      return response.data.success ? response.data.data : null;
    } catch (error) {
      console.error('Error creating project:', error);
      return null;
    }
  },
};