import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Filter, Search, PlusCircle } from "lucide-react";
import { useTaskStore } from "../../application/stores/task.store";
import { useAuthStore } from "../../application/stores/auth.store";
import { projectService } from "../../application/services/project.service";
import { authService } from "../../application/services/auth.service";
import { TaskCard } from "../components/tasks/TaskCard";
import { Header } from "../components/layout/Header";
import { toast } from "sonner";
import { date } from "joi";

export const DashboardPage: React.FC = () => {
  const { tasks, fetchTasks, createTask, updateTask, deleteTask, isLoading } =
    useTaskStore();
  const { user } = useAuthStore();
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [defaultProjectId, setDefaultProjectId] = useState<string>("");
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    fetchTasks();
    loadUsers();
    if (user) {
      loadDefaultProject();
    }
  }, [fetchTasks, user]);

  const loadUsers = async () => {
    try {
      const usersList = await authService.getUsers();
      setUsers(usersList);
    } catch (error) {
      console.error("Error loading users:", error);
    }
  };

  const loadDefaultProject = async () => {
    if (!user) {
      console.log("User not available, skipping project loading");
      return;
    }

    try {
      console.log("Loading default project...");
      const projects = await projectService.getProjects();
      console.log("Existing projects:", projects);

      if (projects.length > 0) {
        setDefaultProjectId(projects[0]._id);
        console.log("Using existing project:", projects[0]._id);
      } else {
        console.log("Creating default project...");
        // Créer un projet par défaut
        const newProject = await projectService.createProject({
          name: "My Tasks",
          description: "Default project for personal tasks",
          color: "#6366f1",
        });
        console.log("Created project:", newProject);
        if (newProject) {
          setDefaultProjectId(newProject._id);
        }
      }
    } catch (error) {
      console.error("Error loading default project:", error);
    }
  };

  const handleCreateTask = async (taskData: any) => {
    if (!defaultProjectId) {
      toast.error("No project available. Please create a project first.");
      return;
    }

    const newTask = {
      ...taskData,
      assignee: taskData.assignee || user?._id,
      project: taskData.project || defaultProjectId,
      status: "todo",
      priority: taskData.priority || "medium",
      tags: taskData.tags
        ? taskData.tags.split(",").map((tag: string) => tag.trim())
        : [],
    };

    await createTask(newTask);
    await fetchTasks(); // Rafraîchir la liste des tâches
    setShowTaskForm(false);
    toast.success("Task created successfully!");
  };

  const handleUpdateTask = async (taskData: any) => {
    if (editingTask) {
      // Formater les données pour le backend
      const updatedTaskData = {
        ...taskData,
        tags: taskData.tags
          ? taskData.tags
              .split(",")
              .map((tag: string) => tag.trim())
              .filter((tag: string) => tag)
          : [],
        dueDate: taskData.dueDate || undefined,
        project: taskData.project || editingTask.project._id,
      };

      console.log("Updating task with data:", updatedTaskData);
      await updateTask(editingTask._id, updatedTaskData);
      setEditingTask(null);
      toast.success("Task updated successfully!");
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    console.log("DashboardPage: handleDeleteTask called for task:", taskId);
    // La confirmation est maintenant gérée dans TaskCard
    console.log("DashboardPage: Proceeding with deletion of task:", taskId);
    await deleteTask(taskId);
    toast.success("Task deleted successfully!");
  };

  const handleStatusChange = async (
    taskId: string,
    newStatus: "todo" | "in-progress" | "done"
  ) => {
    console.log(
      "DashboardPage: handleStatusChange called for task:",
      taskId,
      "new status:",
      newStatus
    );
    await updateTask(taskId, { status: newStatus });
    toast.success(`Task status updated to ${newStatus}!`);
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || task.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const TaskForm: React.FC<{
    task?: any;
    onSubmit: (data: any) => void;
    onCancel: () => void;
    users: any[];
  }> = ({ task, onSubmit, onCancel, users }) => {
    const [formData, setFormData] = useState({
      title: "",
      description: "",
      dueDate: "",
      priority: "medium",
      assignee: user?._id || "",
      tags: "",
      project: "",
    });

    // Réinitialiser le formulaire quand la tâche change
    useEffect(() => {
      setFormData({
        title: task?.title || "",
        description: task?.description || "",
        dueDate: task?.dueDate || "",
        priority: task?.priority || "medium",
        assignee: task?.assignee?._id || user?._id || "",
        tags: task?.tags?.join(", ") || "",
        project: task?.project?._id || "",
      });
    }, [task]);

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      onSubmit(formData);
    };

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      >
        <motion.div
          initial={{ y: 50 }}
          animate={{ y: 0 }}
          className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md"
        >
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            {task ? "Edit Task" : "Create New Task"}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) =>
                  setFormData({ ...formData, dueDate: e.target.value })
                }
                required
                min={new Date().toISOString().split("T")[0]}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Priority
              </label>
              <select
                value={formData.priority}
                onChange={(e) =>
                  setFormData({ ...formData, priority: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Assign To
              </label>
              <select
                value={formData.assignee}
                onChange={(e) =>
                  setFormData({ ...formData, assignee: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              >
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.username} ({u.email})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) =>
                  setFormData({ ...formData, tags: e.target.value })
                }
                placeholder="urgent, design, review"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                type="submit"
                className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                {task ? "Update" : "Create"}
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-indigo-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Tasks</h1>
              <p className="text-gray-600 mt-1">
                Welcome back, {user?.username}!
              </p>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowTaskForm(true)}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors flex items-center space-x-2 shadow-lg"
            >
              <Plus className="h-5 w-5" />
              <span>New Task</span>
            </motion.button>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl shadow-md p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All Status</option>
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
          </div>
        </motion.div>

        {/* Tasks Grid */}
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        ) : (
          <AnimatePresence>
            {filteredTasks.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <PlusCircle className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No tasks found
                </h3>
                <p className="text-gray-600">
                  {searchTerm || statusFilter !== "all"
                    ? "Try adjusting your filters"
                    : "Create your first task to get started!"}
                </p>
              </motion.div>
            ) : (
              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                layout
              >
                {filteredTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onEdit={setEditingTask}
                    onDelete={handleDeleteTask}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </main>

      {/* Task Form Modal */}
      <AnimatePresence>
        {showTaskForm && (
          <TaskForm
            onSubmit={handleCreateTask}
            onCancel={() => setShowTaskForm(false)}
            users={users}
          />
        )}

        {editingTask && (
          <TaskForm
            task={editingTask}
            onSubmit={handleUpdateTask}
            onCancel={() => setEditingTask(null)}
            users={users}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
