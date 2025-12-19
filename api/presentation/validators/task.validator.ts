import Joi from "joi";

export const createTaskSchema = Joi.object({
  title: Joi.string().max(200).required(),
  description: Joi.string().max(1000).allow(""),
  status: Joi.string().valid("todo", "in-progress", "done").default("todo"),
  priority: Joi.string().valid("low", "medium", "high").default("medium"),
  assignee: Joi.string().required(),
  project: Joi.string().required(),
  dueDate: Joi.date().optional(),
  tags: Joi.array().items(Joi.string()).default([]),
});

export const updateTaskSchema = Joi.object({
  title: Joi.string().max(200).optional(),
  description: Joi.string().max(1000).optional(),
  status: Joi.string().valid("todo", "in-progress", "done").optional(),
  priority: Joi.string().valid("low", "medium", "high").optional(),
  assignee: Joi.string().optional(),
  project: Joi.string().optional(),
  dueDate: Joi.date().optional(),
  tags: Joi.array().items(Joi.string()).optional(),
});
