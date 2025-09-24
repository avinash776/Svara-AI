const { validationResult } = require('express-validator');
const ProjectService = require('../services/ProjectService');

class ProjectController {
  async createProject(req, res, next) {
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

      const result = await ProjectService.createProject(req.body, req.user._id);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getProjects(req, res, next) {
    try {
      const { page, limit, status } = req.query;
      const options = { page, limit, status };
      
      const result = await ProjectService.getProjects(req.user._id, options);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getProjectById(req, res, next) {
    try {
      const result = await ProjectService.getProjectById(req.params.id, req.user._id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async updateProject(req, res, next) {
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

      const result = await ProjectService.updateProject(req.params.id, req.body, req.user._id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async deleteProject(req, res, next) {
    try {
      const result = await ProjectService.deleteProject(req.params.id, req.user._id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async addMember(req, res, next) {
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

      const { email } = req.body;
      const result = await ProjectService.addMember(req.params.id, email, req.user._id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async removeMember(req, res, next) {
    try {
      const result = await ProjectService.removeMember(req.params.id, req.params.memberId, req.user._id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ProjectController();