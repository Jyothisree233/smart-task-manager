const express = require('express');
const {
  getTasks,
  getStats,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { createTaskSchema, updateTaskSchema } = require('../utils/validation');

const router = express.Router();

// Protect all routes below
router.use(protect);

router.route('/')
  .get(getTasks)
  .post(validate(createTaskSchema), createTask);

router.route('/stats')
  .get(getStats);

router.route('/:id')
  .put(validate(updateTaskSchema), updateTask)
  .delete(deleteTask);

module.exports = router;
