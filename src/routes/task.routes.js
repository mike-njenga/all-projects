const express = require('express');
const taskController = require('../controllers/task.controller');
const { protect } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const {
  createTaskSchema,
  updateTaskSchema,
} = require('../validators/task.validator');

const router = express.Router();

// All routes require authentication
router.use(protect);

// Task routes
router.get('/stats', taskController.getStats);
router.get('/', taskController.getTasks);
router.post('/', validate(createTaskSchema), taskController.createTask);
router.get('/:id', taskController.getTask);
router.patch('/:id', validate(updateTaskSchema), taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

module.exports = router;

