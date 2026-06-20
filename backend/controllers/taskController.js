const Task = require('../models/Task');
const ApiError = require('../utils/apiError');
const { getIsConnected } = require('../config/db');

// In-memory tasks store for Mock Mode
let mockTasks = [];

// @desc    Get all tasks with search, filter, sort, pagination
// @route   GET /api/tasks
// @access  Private
exports.getTasks = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { search, status, priority, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    const userId = req.user._id;

    // --- MOCK MODE FALLBACK ---
    if (!getIsConnected()) {
      let filteredTasks = mockTasks.filter((t) => t.user === userId);

      if (status) {
        filteredTasks = filteredTasks.filter((t) => t.status === status);
      }

      if (priority) {
        filteredTasks = filteredTasks.filter((t) => t.priority === priority);
      }

      if (search) {
        filteredTasks = filteredTasks.filter((t) =>
          t.title.toLowerCase().includes(search.toLowerCase())
        );
      }

      const total = filteredTasks.length;

      // Sort
      filteredTasks.sort((a, b) => {
        let valA = a[sortBy];
        let valB = b[sortBy];

        if (sortBy === 'priority') {
          const weights = { High: 3, Medium: 2, Low: 1 };
          valA = weights[a.priority] || 0;
          valB = weights[b.priority] || 0;
        }

        if (valA === undefined || valA === null) return 1;
        if (valB === undefined || valB === null) return -1;

        if (typeof valA === 'string' && typeof valB === 'string') {
          return sortOrder === 'desc'
            ? valB.localeCompare(valA)
            : valA.localeCompare(valB);
        }

        // Dates or numbers
        if (valA instanceof Date || !isNaN(Date.parse(valA))) {
          valA = new Date(valA).getTime();
          valB = new Date(valB).getTime();
        }

        return sortOrder === 'desc' ? valB - valA : valA - valB;
      });

      // Pagination
      const paginatedTasks = filteredTasks.slice(skip, skip + limit);

      return res.status(200).json({
        success: true,
        count: paginatedTasks.length,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
        data: paginatedTasks,
      });
    }
    // --------------------------

    // Build filter query
    const query = { user: req.user._id };

    if (status) {
      query.status = status;
    }

    if (priority) {
      query.priority = priority;
    }

    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    // Determine count of matched items
    const total = await Task.countDocuments(query);

    // Build sorting/pagination aggregation pipeline for correct custom sorting
    const pipeline = [
      { $match: query }
    ];

    if (sortBy === 'priority') {
      pipeline.push({
        $addFields: {
          priorityWeight: {
            $switch: {
              branches: [
                { case: { $eq: ['$priority', 'High'] }, then: 3 },
                { case: { $eq: ['$priority', 'Medium'] }, then: 2 },
                { case: { $eq: ['$priority', 'Low'] }, then: 1 }
              ],
              default: 0
            }
          }
        }
      });
      pipeline.push({ $sort: { priorityWeight: sortOrder === 'desc' ? -1 : 1, createdAt: -1 } });
    } else {
      pipeline.push({ $sort: { [sortBy]: sortOrder === 'desc' ? -1 : 1 } });
    }

    // Pagination
    pipeline.push({ $skip: skip });
    pipeline.push({ $limit: limit });

    const tasks = await Task.aggregate(pipeline);

    res.status(200).json({
      success: true,
      count: tasks.length,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get task statistics for dashboard
// @route   GET /api/tasks/stats
// @access  Private
exports.getStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // --- MOCK MODE FALLBACK ---
    if (!getIsConnected()) {
      const userTasks = mockTasks.filter((t) => t.user === userId);

      const stats = {
        status: { Pending: 0, InProgress: 0, Completed: 0 },
        priority: { High: 0, Medium: 0, Low: 0 },
        overdue: 0,
        upcoming: 0,
        total: userTasks.length,
      };

      const now = new Date();
      const upcomingLimit = new Date();
      upcomingLimit.setHours(upcomingLimit.getHours() + 48);

      userTasks.forEach((task) => {
        // Status counts
        const statusKey = task.status.replace(/\s+/g, '');
        if (stats.status[statusKey] !== undefined) {
          stats.status[statusKey]++;
        }

        // Priority counts
        if (stats.priority[task.priority] !== undefined) {
          stats.priority[task.priority]++;
        }

        // Overdue count
        if (task.status !== 'Completed' && task.dueDate) {
          const dueDate = new Date(task.dueDate);
          if (dueDate < now) {
            stats.overdue++;
          } else if (dueDate >= now && dueDate <= upcomingLimit) {
            stats.upcoming++;
          }
        }
      });

      return res.status(200).json({
        success: true,
        data: stats,
      });
    }
    // --------------------------

    // Status counts
    const statusStats = await Task.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Priority counts
    const priorityStats = await Task.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    // Overdue count (Pending or In Progress tasks with past due dates)
    const now = new Date();
    const overdueCount = await Task.countDocuments({
      user: userId,
      status: { $ne: 'Completed' },
      dueDate: { $lt: now }
    });

    // Upcoming due tasks (Due within next 48 hours)
    const upcomingLimit = new Date();
    upcomingLimit.setHours(upcomingLimit.getHours() + 48);
    const upcomingCount = await Task.countDocuments({
      user: userId,
      status: { $ne: 'Completed' },
      dueDate: { $gte: now, $lte: upcomingLimit }
    });

    // Formulate final statistics object
    const stats = {
      status: {
        Pending: 0,
        InProgress: 0,
        Completed: 0
      },
      priority: {
        High: 0,
        Medium: 0,
        Low: 0
      },
      overdue: overdueCount,
      upcoming: upcomingCount,
      total: await Task.countDocuments({ user: userId })
    };

    statusStats.forEach(item => {
      const key = item._id.replace(/\s+/g, ''); // Convert 'In Progress' to 'InProgress'
      stats.status[key] = item.count;
    });

    priorityStats.forEach(item => {
      stats.priority[item._id] = item.count;
    });

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
exports.createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;

    // --- MOCK MODE FALLBACK ---
    if (!getIsConnected()) {
      const task = {
        _id: `mock_task_${Date.now()}`,
        user: req.user._id,
        title,
        description,
        status: status || 'Pending',
        priority: priority || 'Medium',
        dueDate: dueDate ? new Date(dueDate) : null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockTasks.push(task);

      return res.status(201).json({
        success: true,
        data: task,
      });
    }
    // --------------------------

    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      status,
      priority,
      dueDate
    });

    res.status(201).json({
      success: true,
      data: task
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
exports.updateTask = async (req, res, next) => {
  try {
    const taskId = req.params.id;
    const userId = req.user._id;

    // --- MOCK MODE FALLBACK ---
    if (!getIsConnected()) {
      const taskIndex = mockTasks.findIndex(
        (t) => t._id === taskId && t.user === userId
      );

      if (taskIndex === -1) {
        return next(new ApiError(404, `Task not found with id of ${taskId}`));
      }

      const updatedTask = {
        ...mockTasks[taskIndex],
        ...req.body,
        updatedAt: new Date(),
      };

      if (req.body.dueDate) {
        updatedTask.dueDate = new Date(req.body.dueDate);
      }

      mockTasks[taskIndex] = updatedTask;

      return res.status(200).json({
        success: true,
        data: updatedTask,
      });
    }
    // --------------------------

    let task = await Task.findOne({ _id: taskId, user: userId });

    if (!task) {
      return next(new ApiError(404, `Task not found with id of ${taskId}`));
    }

    task = await Task.findByIdAndUpdate(taskId, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
exports.deleteTask = async (req, res, next) => {
  try {
    const taskId = req.params.id;
    const userId = req.user._id;

    // --- MOCK MODE FALLBACK ---
    if (!getIsConnected()) {
      const taskIndex = mockTasks.findIndex(
        (t) => t._id === taskId && t.user === userId
      );

      if (taskIndex === -1) {
        return next(new ApiError(404, `Task not found with id of ${taskId}`));
      }

      mockTasks.splice(taskIndex, 1);

      return res.status(200).json({
        success: true,
        data: {},
      });
    }
    // --------------------------

    const task = await Task.findOne({ _id: taskId, user: userId });

    if (!task) {
      return next(new ApiError(404, `Task not found with id of ${taskId}`));
    }

    await Task.findByIdAndDelete(taskId);

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};
