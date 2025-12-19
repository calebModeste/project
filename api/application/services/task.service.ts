import { Task } from '../../domain/models/Task.js';
import { ITask } from '../../domain/models/Task.js';

export interface TaskResponse {
  success: boolean;
  data?: any;
  error?: string;
}

export class TaskService {
  async createTask(taskData: Partial<ITask>): Promise<TaskResponse> {
    try {
      const task = new Task(taskData);
      await task.save();
      
      const populatedTask = await Task.findById(task._id)
        .populate('assignee', 'username email')
        .populate('project', 'name color');
      
      return {
        success: true,
        data: populatedTask
      };
    } catch (error) {
      console.error('Create task error:', error);
      return {
        success: false,
        error: 'Failed to create task'
      };
    }
  }

  async getTasks(filters: any = {}): Promise<TaskResponse> {
    try {
      const query = Task.find(filters)
        .populate('assignee', 'username email')
        .populate('project', 'name color')
        .sort({ createdAt: -1 });
      
      const tasks = await query.exec();
      
      return {
        success: true,
        data: tasks
      };
    } catch (error) {
      console.error('Get tasks error:', error);
      return {
        success: false,
        error: 'Failed to fetch tasks'
      };
    }
  }

  async getTaskById(taskId: string): Promise<TaskResponse> {
    try {
      const task = await Task.findById(taskId)
        .populate('assignee', 'username email')
        .populate('project', 'name color');
      
      if (!task) {
        return {
          success: false,
          error: 'Task not found'
        };
      }
      
      return {
        success: true,
        data: task
      };
    } catch (error) {
      console.error('Get task error:', error);
      return {
        success: false,
        error: 'Failed to fetch task'
      };
    }
  }

  async updateTask(taskId: string, updateData: Partial<ITask>): Promise<TaskResponse> {
    try {
      const task = await Task.findByIdAndUpdate(
        taskId,
        updateData,
        { new: true, runValidators: true }
      )
        .populate('assignee', 'username email')
        .populate('project', 'name color');
      
      if (!task) {
        return {
          success: false,
          error: 'Task not found'
        };
      }
      
      return {
        success: true,
        data: task
      };
    } catch (error) {
      console.error('Update task error:', error);
      return {
        success: false,
        error: 'Failed to update task'
      };
    }
  }

  async deleteTask(taskId: string): Promise<TaskResponse> {
    try {
      const task = await Task.findByIdAndDelete(taskId);
      
      if (!task) {
        return {
          success: false,
          error: 'Task not found'
        };
      }
      
      return {
        success: true,
        data: { message: 'Task deleted successfully' }
      };
    } catch (error) {
      console.error('Delete task error:', error);
      return {
        success: false,
        error: 'Failed to delete task'
      };
    }
  }
}