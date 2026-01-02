import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";
import { User } from "../models/User";
import { AppError } from "../utils/AppError";

export const requireAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      throw new AppError("Authorization header missing", 401);
    }

    const token = header.split(" ")[1];
    const payload = verifyToken(token);

    const user = await User.findById(payload.sub);
    if (!user || user.status === "inactive") {
      throw new AppError("User not found or inactive", 401);
    }

    req.user = user;
    next();
  } catch (err) {
    if (err instanceof AppError) return next(err);
    return next(new AppError("Invalid or expired token", 401));
  }
};

