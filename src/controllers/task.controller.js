const { asyncHandler } = require('../middlewares/errorHandler');
const taskService = require('../services/task.service');

const taskController = {
    // Get task statistics
    getStats: asyncHandler(async (req, res) => {
        const result = await taskService.getTaskStats(req.user.id, req.user.role);
        res.status(200).json({
            message: 'Task statistics fetched successfully',
            data: result,
        });
    }),

    // Get all tasks with filters and pagination
    getTasks: asyncHandler(async (req, res) => {
        const filters = {
            status: req.query.status,
            priority: req.query.priority,
            assignedTo: req.query.assignedTo,
            search: req.query.search,
            page: parseInt(req.query.page) || 1,
            limit: parseInt(req.query.limit) || 10,
            sortBy: req.query.sortBy || 'createdAt',
            sortOrder: req.query.sortOrder || 'desc',
        };

        const result = await taskService.getTasks(filters, req.user.id, req.user.role);
        res.status(200).json({
            message: 'Tasks fetched successfully',
            data: result,
        });
    }),

    // Create new task
    createTask: asyncHandler(async (req, res) => {
        const result = await taskService.createTask(req.body, req.user.id);
        res.status(201).json({
            message: 'Task created successfully',
            data: result,
        });
    }),

    // Get single task by ID
    getTask: asyncHandler(async (req, res) => {
        const { id } = req.params;
        const result = await taskService.getTaskById(id, req.user.id, req.user.role);
        res.status(200).json({
            message: 'Task fetched successfully',
            data: result,
        });
    }),

    // Update task
    updateTask: asyncHandler(async (req, res) => {
        const { id } = req.params;
        const result = await taskService.updateTask(id, req.body, req.user.id, req.user.role);
        res.status(200).json({
            message: 'Task updated successfully',
            data: result,
        });
    }),

    // Delete task
    deleteTask: asyncHandler(async (req, res) => {
        const { id } = req.params;
        const result = await taskService.deleteTask(id, req.user.id, req.user.role);
        res.status(200).json({
            message: 'Task deleted successfully',
            data: result,
        });
    }),
};

module.exports = taskController;

