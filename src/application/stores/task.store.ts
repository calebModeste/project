import { create } from "zustand";
import { Task, taskService } from "../services/task.service";

interface TaskState {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;

  setTasks: (tasks: Task[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  fetchTasks: () => Promise<void>;
  createTask: (
    taskData: Omit<Task, "_id" | "createdAt" | "updatedAt">
  ) => Promise<void>;
  updateTask: (taskId: string, taskData: Partial<Task>) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  fetchTasksByProject: (projectId: string) => Promise<void>;
}

export const useTaskStore = create<TaskState>()((set, get) => ({
  tasks: [],
  isLoading: false,
  error: null,

  setTasks: (tasks) => set({ tasks }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),

  fetchTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const tasks = await taskService.getTasks();
      set({ tasks, isLoading: false });
    } catch (error) {
      set({ error: "Failed to fetch tasks", isLoading: false });
    }
  },

  createTask: async (taskData) => {
    set({ isLoading: true, error: null });
    try {
      const newTask = await taskService.createTask(taskData);
      if (newTask) {
        console.log("Task created successfully:", newTask);
        set({ tasks: [...get().tasks, newTask], isLoading: false });
      } else {
        console.error("Task creation returned null");
        set({ error: "Failed to create task", isLoading: false });
      }
    } catch (error) {
      console.error("Task creation error:", error);
      set({ error: "Failed to create task", isLoading: false });
    }
  },

  updateTask: async (taskId, taskData) => {
    set({ isLoading: true, error: null });
    try {
      console.log("Updating task in store:", taskId, taskData);
      const updatedTask = await taskService.updateTask(taskId, taskData);
      if (updatedTask) {
        console.log("Task updated successfully:", updatedTask);
        set({
          tasks: get().tasks.map((task) =>
            task._id === taskId ? updatedTask : task
          ),
          isLoading: false,
        });
      } else {
        console.error("Task update returned null");
        set({ error: "Failed to update task", isLoading: false });
      }
    } catch (error) {
      console.error("Task update error:", error);
      set({ error: "Failed to update task", isLoading: false });
    }
  },

  deleteTask: async (taskId) => {
    set({ isLoading: true, error: null });
    try {
      console.log("Deleting task:", taskId);
      const success = await taskService.deleteTask(taskId);
      if (success) {
        console.log("Task deleted successfully");
        set({
          tasks: get().tasks.filter((task) => task._id !== taskId),
          isLoading: false,
        });
      } else {
        console.error("Task deletion failed");
        set({ error: "Failed to delete task", isLoading: false });
      }
    } catch (error) {
      console.error("Task deletion error:", error);
      set({ error: "Failed to delete task", isLoading: false });
    }
  },

  fetchTasksByProject: async (projectId: string) => {
    set({ isLoading: true, error: null });
    try {
      const tasks = await taskService.getTasksByProject(projectId);
      set({ tasks, isLoading: false });
    } catch (error) {
      set({ error: "Failed to fetch tasks by project", isLoading: false });
    }
  },
}));
