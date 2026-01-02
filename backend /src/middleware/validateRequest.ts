import { Request, Response, NextFunction } from "express";
import { Schema } from "joi";
import { AppError } from "../utils/AppError";

export const validate =
  (schema: Schema) => (req: Request, _res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(
      { body: req.body, query: req.query, params: req.params },
      { abortEarly: false, allowUnknown: true }
    );
    if (error) {
      return next(
        new AppError(
          "Validation failed",
          400,
          error.details.map((d) => d.message)
        )
      );
    }
    req.body = value.body ?? req.body;
    req.query = value.query ?? req.query;
    req.params = value.params ?? req.params;
    return next();
  };

