const Joi = require('joi');

const createTaskSchema = Joi.object({
  title: Joi.string().min(3).max(200).required().messages({
    'string.min': 'Title must be at least 3 characters long',
    'string.max': 'Title cannot exceed 200 characters',
    'any.required': 'Title is required',
  }),
  description: Joi.string().max(1000).allow('', null).messages({
    'string.max': 'Description cannot exceed 1000 characters',
  }),
  status: Joi.string().valid('todo', 'in_progress', 'review', 'completed').messages({
    'any.only': 'Status must be one of: todo, in_progress, review, completed',
  }),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent').messages({
    'any.only': 'Priority must be one of: low, medium, high, urgent',
  }),
  dueDate: Joi.date().iso().allow(null).messages({
    'date.format': 'Due date must be a valid ISO date',
  }),
  assignedTo: Joi.string().uuid().allow(null).messages({
    'string.guid': 'Assigned to must be a valid UUID',
  }),
  tags: Joi.array().items(Joi.string()).default([]).messages({
    'array.base': 'Tags must be an array of strings',
  }),
});

const updateTaskSchema = Joi.object({
  title: Joi.string().min(3).max(200),
  description: Joi.string().max(1000).allow('', null),
  status: Joi.string().valid('todo', 'in_progress', 'review', 'completed'),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent'),
  dueDate: Joi.date().iso().allow(null),
  assignedTo: Joi.string().uuid().allow(null),
  tags: Joi.array().items(Joi.string()),
}).min(1).messages({
  'object.min': 'At least one field must be provided for update',
});

module.exports = {
  createTaskSchema,
  updateTaskSchema,
};

