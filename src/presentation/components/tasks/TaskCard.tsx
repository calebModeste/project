import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, User, Tag, Edit3, Trash2, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { Task } from '../../../application/services/task.service';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (taskId: string, newStatus: 'todo' | 'in-progress' | 'done') => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onEdit, onDelete, onStatusChange }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  
  // Fonction de suppression directe sans confirmation
  const handleDelete = React.useCallback((event: React.MouseEvent) => {
    console.log('DIRECT DELETE: Deleting task:', task._id, '-', task.title);
    
    // Bloquer l'événement
    event.preventDefault();
    event.stopPropagation();
    
    // Supprimer directement
    setIsDeleting(true);
    onDelete(task._id);
    
    // Réinitialiser le bouton après 2 secondes
    setTimeout(() => {
      console.log('DIRECT DELETE: Resetting button state');
      setIsDeleting(false);
    }, 2000);
  }, [task._id, task.title, onDelete]);

  // Fonction pour changer le statut
  const handleStatusChange = React.useCallback(async (event: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = event.target.value as 'todo' | 'in-progress' | 'done';
    console.log('STATUS CHANGE: Changing task', task._id, 'from', task.status, 'to', newStatus);
    
    setIsUpdatingStatus(true);
    try {
      await onStatusChange(task._id, newStatus);
      console.log('STATUS CHANGE: Status updated successfully');
    } catch (error) {
      console.error('STATUS CHANGE: Error updating status:', error);
    } finally {
      setIsUpdatingStatus(false);
    }
  }, [task._id, task.status, onStatusChange]);
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-500 bg-red-50';
      case 'medium': return 'text-yellow-500 bg-yellow-50';
      case 'low': return 'text-green-500 bg-green-50';
      default: return 'text-gray-500 bg-gray-50';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'done': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'in-progress': return <Clock className="h-4 w-4 text-blue-500" />;
      default: return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ scale: 1.02, boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="bg-white rounded-xl shadow-md border border-gray-200 p-6 hover:shadow-lg transition-all duration-300"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <motion.h3 
            className="text-lg font-semibold text-gray-900 mb-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            {task.title}
          </motion.h3>
          
          {task.description && (
            <motion.p 
              className="text-gray-600 text-sm mb-3 line-clamp-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              {task.description}
            </motion.p>
          )}
        </div>
        
        <motion.div 
          className="flex items-center space-x-2"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
            {task.priority}
          </span>
          
          {/* Sélecteur de statut */}
          <select
            value={task.status}
            onChange={handleStatusChange}
            disabled={isUpdatingStatus}
            className={`text-xs font-medium rounded-full px-2 py-1 border-0 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer transition-all duration-200 ${
              task.status === 'done' ? 'bg-green-100 text-green-800' :
              task.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
              'bg-gray-100 text-gray-800'
            } ${isUpdatingStatus ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <option value="todo">À faire</option>
            <option value="in-progress">En cours</option>
            <option value="done">Terminé</option>
          </select>
        </motion.div>
      </div>

      <div className="space-y-3">
        <motion.div 
          className="flex items-center space-x-2 text-sm text-gray-600"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <User className="h-4 w-4" />
          <span>{task.assignee.username}</span>
        </motion.div>

        <motion.div 
          className="flex items-center space-x-2 text-sm text-gray-600"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div 
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: task.project.color }}
          />
          <span>{task.project.name}</span>
        </motion.div>

        {task.dueDate && (
          <motion.div 
            className="flex items-center space-x-2 text-sm text-gray-600"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Calendar className="h-4 w-4" />
            <span>{formatDate(task.dueDate)}</span>
          </motion.div>
        )}

        {task.tags.length > 0 && (
          <motion.div 
            className="flex items-center space-x-2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <Tag className="h-4 w-4 text-gray-400" />
            <div className="flex flex-wrap gap-1">
              {task.tags.map((tag, index) => (
                <motion.span
                  key={index}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.8 + index * 0.1 }}
                  className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                >
                  {tag}
                </motion.span>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      <motion.div 
        className="flex items-center justify-end space-x-2 mt-4 pt-4 border-t border-gray-100"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
      >
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onEdit(task)}
          className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors"
        >
          <Edit3 className="h-4 w-4" />
          <span>Edit</span>
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleDelete}
          disabled={isDeleting}
          className={`flex items-center space-x-1 text-red-600 hover:text-red-700 text-sm font-medium transition-colors ${
            isDeleting ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          <Trash2 className="h-4 w-4" />
          <span>{isDeleting ? 'Deleting...' : 'Delete'}</span>
        </motion.button>
      </motion.div>
    </motion.div>
  );
};