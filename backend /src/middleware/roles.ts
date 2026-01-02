import { Request, Response, NextFunction } from "express";
import { Role } from "../types/roles";
import { AppError } from "../utils/AppError";

export const requireRole = (allowed: Role[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const role = req.user?.role;
    if (!role || !allowed.includes(role)) {
      return next(new AppError("Forbidden", 403));
    }
    next();
  };
};

