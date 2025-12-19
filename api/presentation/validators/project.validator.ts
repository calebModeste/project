import Joi from "joi";

export const createProjectSchema = Joi.object({
  name: Joi.string().max(100).required(),
  description: Joi.string().max(500).allow(""),
  color: Joi.string().default("#6366f1"),
});

export const updateProjectSchema = Joi.object({
  name: Joi.string().max(100).optional(),
  description: Joi.string().max(500).optional(),
  color: Joi.string().optional(),
  members: Joi.array().items(Joi.string()).optional(),
});

export const addMemberSchema = Joi.object({
  userId: Joi.string().required(),
});
