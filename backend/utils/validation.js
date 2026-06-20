const Joi = require('joi');

const registerSchema = Joi.object({
  name: Joi.string().required().trim().messages({
    'any.required': 'Name is required',
    'string.empty': 'Name cannot be empty',
  }),
  email: Joi.string().email().required().trim().lowercase().messages({
    'any.required': 'Email is required',
    'string.email': 'Please provide a valid email address',
  }),
  password: Joi.string().min(6).required().messages({
    'any.required': 'Password is required',
    'string.min': 'Password must be at least 6 characters long',
  }),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required().trim().lowercase().messages({
    'any.required': 'Email is required',
    'string.email': 'Please provide a valid email address',
  }),
  password: Joi.string().required().messages({
    'any.required': 'Password is required',
  }),
});

const createTaskSchema = Joi.object({
  title: Joi.string().required().trim().max(100).messages({
    'any.required': 'Task title is required',
    'string.empty': 'Task title cannot be empty',
    'string.max': 'Task title cannot exceed 100 characters',
  }),
  description: Joi.string().allow('').trim().optional(),
  status: Joi.string().valid('Pending', 'In Progress', 'Completed').default('Pending'),
  priority: Joi.string().valid('Low', 'Medium', 'High').default('Medium'),
  dueDate: Joi.date().allow(null).optional(),
});

const updateTaskSchema = Joi.object({
  title: Joi.string().trim().max(100).optional(),
  description: Joi.string().allow('').trim().optional(),
  status: Joi.string().valid('Pending', 'In Progress', 'Completed').optional(),
  priority: Joi.string().valid('Low', 'Medium', 'High').optional(),
  dueDate: Joi.date().allow(null).optional(),
});

module.exports = {
  registerSchema,
  loginSchema,
  createTaskSchema,
  updateTaskSchema,
};
