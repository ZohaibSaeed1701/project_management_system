import Joi from "joi";
import { Roles } from "../types/roles";

export const updateUserSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().min(2).max(80),
    phone: Joi.string().optional(),
    role: Joi.string().valid(Roles.ADMIN, Roles.PROJECT_MANAGER, Roles.DEVELOPER),
    status: Joi.string().valid("active", "inactive"),
  }),
});

