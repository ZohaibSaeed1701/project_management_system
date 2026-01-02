import Joi from "joi";

const base = {
  name: Joi.string().min(2).max(200),
  description: Joi.string().max(5000).allow("", null),
  priority: Joi.string().valid("low", "medium", "high"),
  status: Joi.string().valid("todo", "in_progress", "completed"),
  assignedUsers: Joi.array().items(Joi.string().hex().length(24)).default([]),
  project: Joi.string().hex().length(24),
  deadline: Joi.date().optional(),
};

export const createTaskSchema = Joi.object({
  body: Joi.object({
    ...base,
    name: base.name.required(),
    project: base.project.required(),
  }),
});

export const updateTaskSchema = Joi.object({
  body: Joi.object(base),
});

