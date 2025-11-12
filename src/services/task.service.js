const { supabaseAdmin } = require('../config/supabase');
const { AppError } = require('../middlewares/errorHandler');

// Helper function to format task response
const formatTask = (task) => {
    return {
        id: task.id,
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        dueDate: task.due_date,
        tags: task.tags || [],
        createdBy: task.creator ? {
            id: task.creator.id,
            firstName: task.creator.first_name,
            lastName: task.creator.last_name,
            avatarUrl: task.creator.avatar_url,
        } : null,
        assignedTo: task.assignee ? {
            id: task.assignee.id,
            firstName: task.assignee.first_name,
            lastName: task.assignee.last_name,
            avatarUrl: task.assignee.avatar_url,
        } : null,
        createdAt: task.created_at,
        updatedAt: task.updated_at,
    };
};

const taskService = {
    // Create new task
    createTask: async (taskData, creatorId) => {
        const { title, description, status, priority, dueDate, assignedTo, tags } = taskData;

        const { data: task, error } = await supabaseAdmin
            .from('tasks')
            .insert([
                {
                    title,
                    description,
                    status: status || 'todo',
                    priority: priority || 'medium',
                    due_date: dueDate,
                    assigned_to: assignedTo,
                    created_by: creatorId,
                    tags: tags || [],
                },
            ])
            .select(`
                *,
                creator:profiles!tasks_created_by_fkey(id, first_name, last_name, avatar_url),
                creator_auth:auth.users!tasks_created_by_fkey(email),
                assignee:profiles!tasks_assigned_to_fkey(id, first_name, last_name, avatar_url),
                assignee_auth:auth.users!tasks_assigned_to_fkey(email)
            `)
            .single();

        if (error) {
            throw new AppError('Failed to create task', 500);
        }

        return formatTask(task);
    },

    // Get all tasks with filters and pagination
    getTasks: async (filters, userId, userRole) => {
        const { status, priority, assignedTo, search, page, limit, sortBy, sortOrder } = filters;

        let query = supabaseAdmin
            .from('tasks')
            .select(`
                *,
                creator:profiles!tasks_created_by_fkey(id, first_name, last_name, avatar_url),
                assignee:profiles!tasks_assigned_to_fkey(id, first_name, last_name, avatar_url)
            `, { count: 'exact' });

        // Apply role-based filtering
        if (userRole === 'user') {
            // Users can only see tasks they created or are assigned to
            query = query.or(`created_by.eq.${userId},assigned_to.eq.${userId}`);
        }
        // Managers and Admins can see all tasks

        // Apply filters
        if (status) query = query.eq('status', status);
        if (priority) query = query.eq('priority', priority);
        if (assignedTo) query = query.eq('assigned_to', assignedTo);
        if (search) {
            query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
        }

        // Apply sorting
        const sortColumn = sortBy === 'createdAt' ? 'created_at' : 
                           sortBy === 'updatedAt' ? 'updated_at' :
                           sortBy === 'dueDate' ? 'due_date' : sortBy;
        
        query = query.order(sortColumn, { ascending: sortOrder === 'asc' });

        // Apply pagination
        const from = (page - 1) * limit;
        const to = from + limit - 1;
        query = query.range(from, to);

        const { data: tasks, error, count } = await query;

        if (error) {
            throw new AppError('Failed to fetch tasks', 500);
        }

        return {
            tasks: tasks.map(task => formatTask(task)),
            pagination: {
                page,
                limit,
                total: count,
                totalPages: Math.ceil(count / limit),
            },
        };
    },

    // Get single task by ID
    getTaskById: async (taskId, userId, userRole) => {
        const { data: task, error } = await supabaseAdmin
            .from('tasks')
            .select(`
                *,
                creator:profiles!tasks_created_by_fkey(id, first_name, last_name, avatar_url),
                assignee:profiles!tasks_assigned_to_fkey(id, first_name, last_name, avatar_url)
            `)
            .eq('id', taskId)
            .single();

        if (error || !task) {
            throw new AppError('Task not found', 404);
        }

        // Check permissions
        if (userRole === 'user') {
            if (task.created_by !== userId && task.assigned_to !== userId) {
                throw new AppError('You do not have access to this task', 403);
            }
        }

        return formatTask(task);
    },

    // Update task
    updateTask: async (taskId, updates, userId, userRole) => {
        // Get existing task
        const existingTask = await taskService.getTaskById(taskId, userId, userRole);

        // Check permissions for updates
        if (userRole === 'user' && existingTask.createdBy.id !== userId) {
            throw new AppError('You can only update tasks you created', 403);
        }

        const updateData = {};
        if (updates.title !== undefined) updateData.title = updates.title;
        if (updates.description !== undefined) updateData.description = updates.description;
        if (updates.status !== undefined) updateData.status = updates.status;
        if (updates.priority !== undefined) updateData.priority = updates.priority;
        if (updates.dueDate !== undefined) updateData.due_date = updates.dueDate;
        if (updates.assignedTo !== undefined) updateData.assigned_to = updates.assignedTo;
        if (updates.tags !== undefined) updateData.tags = updates.tags;

        const { data: task, error } = await supabaseAdmin
            .from('tasks')
            .update(updateData)
            .eq('id', taskId)
            .select(`
                *,
                creator:profiles!tasks_created_by_fkey(id, first_name, last_name, avatar_url),
                assignee:profiles!tasks_assigned_to_fkey(id, first_name, last_name, avatar_url)
            `)
            .single();

        if (error) {
            throw new AppError('Failed to update task', 500);
        }

        return formatTask(task);
    },

    // Delete task
    deleteTask: async (taskId, userId, userRole) => {
        // Get existing task to check permissions
        const existingTask = await taskService.getTaskById(taskId, userId, userRole);

        // Only creator or admin can delete
        if (userRole !== 'admin' && existingTask.createdBy.id !== userId) {
            throw new AppError('You can only delete tasks you created', 403);
        }

        const { error } = await supabaseAdmin
            .from('tasks')
            .delete()
            .eq('id', taskId);

        if (error) {
            throw new AppError('Failed to delete task', 500);
        }

        return { message: 'Task deleted successfully' };
    },

    // Get task statistics
    getTaskStats: async (userId, userRole) => {
        let query = supabaseAdmin.from('tasks').select('status, priority');

        if (userRole === 'user') {
            query = query.or(`created_by.eq.${userId},assigned_to.eq.${userId}`);
        }

        const { data: tasks, error } = await query;

        if (error) {
            throw new AppError('Failed to fetch task statistics', 500);
        }

        const stats = {
            total: tasks.length,
            byStatus: {
                todo: tasks.filter(t => t.status === 'todo').length,
                in_progress: tasks.filter(t => t.status === 'in_progress').length,
                review: tasks.filter(t => t.status === 'review').length,
                completed: tasks.filter(t => t.status === 'completed').length,
            },
            byPriority: {
                low: tasks.filter(t => t.priority === 'low').length,
                medium: tasks.filter(t => t.priority === 'medium').length,
                high: tasks.filter(t => t.priority === 'high').length,
                urgent: tasks.filter(t => t.priority === 'urgent').length,
            },
        };

        return stats;
    }
};

module.exports = taskService;
