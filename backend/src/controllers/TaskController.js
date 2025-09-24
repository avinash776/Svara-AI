const { validationResult } = require('express-validator');
const TaskService = require('../services/TaskService');

class TaskController {
  async createTask(req, res, next) {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const result = await TaskService.createTask(req.body, req.user._id);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getTasksByProject(req, res, next) {
    try {
      const { page, limit, status, priority, assignedTo } = req.query;
      const options = { page, limit, status, priority, assignedTo };
      
      const result = await TaskService.getTasksByProject(req.params.projectId, req.user._id, options);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getUserTasks(req, res, next) {
    try {
      const { page, limit, status, overdue } = req.query;
      const options = { page, limit, status, overdue: overdue === 'true' };
      
      const result = await TaskService.getUserTasks(req.user._id, options);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getDashboardData(req, res, next) {
    try {
      console.log('Dashboard request - User:', req.user);
      console.log('Dashboard request - User ID:', req.user._id);
      
      const result = await TaskService.getDashboardData(req.user._id);
      res.status(200).json(result);
    } catch (error) {
      console.error('Dashboard error:', error);
      next(error);
    }
  }

  async getAllTasks(req, res, next) {
    try {
      const { projectId, status, priority, page, limit } = req.query;
      const options = { projectId, status, priority, page, limit };
      
      const result = await TaskService.getAllTasks(req.user._id, options);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getTaskById(req, res, next) {
    try {
      const result = await TaskService.getTaskById(req.params.id, req.user._id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async updateTask(req, res, next) {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const result = await TaskService.updateTask(req.params.id, req.body, req.user._id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async updateTaskStatus(req, res, next) {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { status } = req.body;
      const result = await TaskService.updateTaskStatus(req.params.id, status, req.user._id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async bulkUpdateTaskStatus(req, res, next) {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { taskIds, status } = req.body;
      const result = await TaskService.bulkUpdateTaskStatus(taskIds, status, req.user._id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async deleteTask(req, res, next) {
    try {
      const result = await TaskService.deleteTask(req.params.id, req.user._id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getDashboard(req, res, next) {
    try {
      const result = await TaskService.getDashboardData(req.user._id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TaskController();