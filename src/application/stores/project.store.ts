import { create } from "zustand";
import { projectService, Project } from "../services/project.service";

interface ProjectStore {
  projects: Project[];
  currentProject: Project | null;
  isLoading: boolean;
  error: string | null;

  fetchProjects: () => Promise<void>;
  fetchProjectById: (projectId: string) => Promise<void>;
  createProject: (
    projectData: Omit<
      Project,
      "_id" | "createdAt" | "updatedAt" | "owner" | "members"
    >
  ) => Promise<void>;
  updateProject: (
    projectId: string,
    projectData: Partial<Project>
  ) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
  addMember: (projectId: string, userId: string) => Promise<void>;
  removeMember: (projectId: string, userId: string) => Promise<void>;
  getProjectTasks: (projectId: string) => Promise<any[]>;
  setCurrentProject: (project: Project | null) => void;
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  projects: [],
  currentProject: null,
  isLoading: false,
  error: null,

  fetchProjects: async () => {
    set({ isLoading: true, error: null });
    try {
      const projects = await projectService.getProjects();
      set({ projects, isLoading: false });
    } catch (error) {
      set({ error: "Failed to fetch projects", isLoading: false });
    }
  },

  fetchProjectById: async (projectId: string) => {
    set({ isLoading: true, error: null });
    try {
      const project = await projectService.getProjectById(projectId);
      set({ currentProject: project, isLoading: false });
    } catch (error) {
      set({ error: "Failed to fetch project", isLoading: false });
    }
  },

  createProject: async (projectData) => {
    set({ isLoading: true, error: null });
    try {
      const newProject = await projectService.createProject(projectData);
      if (newProject) {
        set((state) => ({
          projects: [...state.projects, newProject],
          isLoading: false,
        }));
      } else {
        set({ error: "Failed to create project", isLoading: false });
      }
    } catch (error) {
      set({ error: "Failed to create project", isLoading: false });
    }
  },

  updateProject: async (projectId: string, projectData: Partial<Project>) => {
    set({ isLoading: true, error: null });
    try {
      const updatedProject = await projectService.updateProject(
        projectId,
        projectData
      );
      if (updatedProject) {
        set((state) => ({
          projects: state.projects.map((p) =>
            p._id === projectId ? updatedProject : p
          ),
          currentProject:
            state.currentProject?._id === projectId
              ? updatedProject
              : state.currentProject,
          isLoading: false,
        }));
      } else {
        set({ error: "Failed to update project", isLoading: false });
      }
    } catch (error) {
      set({ error: "Failed to update project", isLoading: false });
    }
  },

  deleteProject: async (projectId: string) => {
    set({ isLoading: true, error: null });
    try {
      const success = await projectService.deleteProject(projectId);
      if (success) {
        set((state) => ({
          projects: state.projects.filter((p) => p._id !== projectId),
          currentProject:
            state.currentProject?._id === projectId
              ? null
              : state.currentProject,
          isLoading: false,
        }));
      } else {
        set({ error: "Failed to delete project", isLoading: false });
      }
    } catch (error) {
      set({ error: "Failed to delete project", isLoading: false });
    }
  },

  addMember: async (projectId: string, userId: string) => {
    set({ isLoading: true, error: null });
    try {
      const updatedProject = await projectService.addMember(projectId, userId);
      if (updatedProject) {
        set((state) => ({
          projects: state.projects.map((p) =>
            p._id === projectId ? updatedProject : p
          ),
          currentProject:
            state.currentProject?._id === projectId
              ? updatedProject
              : state.currentProject,
          isLoading: false,
        }));
      } else {
        set({ error: "Failed to add member", isLoading: false });
      }
    } catch (error) {
      set({ error: "Failed to add member", isLoading: false });
    }
  },

  removeMember: async (projectId: string, userId: string) => {
    set({ isLoading: true, error: null });
    try {
      const updatedProject = await projectService.removeMember(
        projectId,
        userId
      );
      if (updatedProject) {
        set((state) => ({
          projects: state.projects.map((p) =>
            p._id === projectId ? updatedProject : p
          ),
          currentProject:
            state.currentProject?._id === projectId
              ? updatedProject
              : state.currentProject,
          isLoading: false,
        }));
      } else {
        set({ error: "Failed to remove member", isLoading: false });
      }
    } catch (error) {
      set({ error: "Failed to remove member", isLoading: false });
    }
  },

  getProjectTasks: async (projectId: string) => {
    set({ isLoading: true, error: null });
    try {
      const tasks = await projectService.getProjectTasks(projectId);
      set({ isLoading: false });
      return tasks;
    } catch (error) {
      set({ error: "Failed to get project tasks", isLoading: false });
      return [];
    }
  },

  setCurrentProject: (project: Project | null) => {
    set({ currentProject: project });
  },
}));
