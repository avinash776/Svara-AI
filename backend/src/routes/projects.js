const express = require('express');
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const ProjectController = require('../controllers/ProjectController');

const router = express.Router();

// Project validation
const projectValidation = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Project name must be between 1 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot be more than 500 characters')
];

const addMemberValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email')
];

// All routes are protected
router.use(protect);

// Routes
router.post('/', projectValidation, ProjectController.createProject);
router.get('/', ProjectController.getProjects);
router.get('/:id', ProjectController.getProjectById);
router.put('/:id', projectValidation, ProjectController.updateProject);
router.delete('/:id', ProjectController.deleteProject);
router.post('/:id/members', addMemberValidation, ProjectController.addMember);
router.delete('/:id/members/:memberId', ProjectController.removeMember);

module.exports = router;