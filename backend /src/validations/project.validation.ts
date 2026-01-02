import Joi from "joi";

const base = {
  name: Joi.string().min(2).max(120),
  description: Joi.string().max(2000).allow("", null),
  startDate: Joi.date().optional(),
  endDate: Joi.date().optional(),
  assignedUsers: Joi.array().items(Joi.string().hex().length(24)).default([]),
};

export const createProjectSchema = Joi.object({
  body: Joi.object({
    ...base,
    name: base.name.required(),
  }),
});

export const updateProjectSchema = Joi.object({
  body: Joi.object(base),
});

