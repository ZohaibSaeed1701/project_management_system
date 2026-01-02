import Joi from "joi";
import { Roles } from "../types/roles";

export const signupSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().min(2).max(80).required(),
    email: Joi.string().email().required(),
    phone: Joi.string().optional(),
    password: Joi.string().min(4).required(),
    role: Joi.string()
      .valid(Roles.ADMIN, Roles.PROJECT_MANAGER, Roles.DEVELOPER)
      .required(),
  }),
});

export const signinSchema = Joi.object({
  body: Joi.object({
    emailOrPhone: Joi.string().required(),
    password: Joi.string().required(),
  }),
});

