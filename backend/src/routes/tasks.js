const express = require('express');
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const TaskController = require('../controllers/TaskController');

const router = express.Router();

// Task validation
const taskValidation = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Task title must be between 1 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot be more than 1000 characters'),
  body('status')
    .optional()
    .isIn(['todo', 'in-progress', 'done'])
    .withMessage('Status must be one of: todo, in-progress, done'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be one of: low, medium, high'),
  body('deadline')
    .optional()
    .isISO8601()
    .withMessage('Deadline must be a valid date'),
  body('projectId')
    .isMongoId()
    .withMessage('Please provide a valid project ID')
];

const updateTaskValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Task title must be between 1 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot be more than 1000 characters'),
  body('status')
    .optional()
    .isIn(['todo', 'in-progress', 'done'])
    .withMessage('Status must be one of: todo, in-progress, done'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be one of: low, medium, high'),
  body('deadline')
    .optional()
    .isISO8601()
    .withMessage('Deadline must be a valid date')
];

const statusUpdateValidation = [
  body('status')
    .isIn(['todo', 'in-progress', 'done'])
    .withMessage('Status must be one of: todo, in-progress, done')
];

const bulkStatusUpdateValidation = [
  body('taskIds')
    .isArray({ min: 1 })
    .withMessage('Please provide an array of task IDs'),
  body('taskIds.*')
    .isMongoId()
    .withMessage('All task IDs must be valid'),
  body('status')
    .isIn(['todo', 'in-progress', 'done'])
    .withMessage('Status must be one of: todo, in-progress, done')
];

// All routes are protected
router.use(protect);

// Routes
router.post('/', taskValidation, TaskController.createTask);
router.get('/dashboard', TaskController.getDashboardData);
router.get('/my-tasks', TaskController.getUserTasks);
router.get('/all', TaskController.getAllTasks);
router.get('/project/:projectId', TaskController.getTasksByProject);
router.get('/:id', TaskController.getTaskById);
router.put('/:id', updateTaskValidation, TaskController.updateTask);
router.patch('/:id/status', statusUpdateValidation, TaskController.updateTaskStatus);
router.patch('/bulk-status', bulkStatusUpdateValidation, TaskController.bulkUpdateTaskStatus);
router.delete('/:id', TaskController.deleteTask);

module.exports = router;