import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User";
import { AppError } from "../utils/AppError";
import { Roles } from "../types/roles";

const sanitizeUser = (user: any) => {
  const { password, __v, ...rest } = user.toObject();
  return rest;
};

const ensureAdminUser = async () => {
  const adminEmail = "admin@gmail.com";
  const adminPass = "admin";
  const existing = await User.findOne({ email: adminEmail });
  if (!existing) {
    const hashed = await bcrypt.hash(adminPass, 10);
    await User.create({
      name: "Admin",
      email: adminEmail,
      password: hashed,
      role: Roles.ADMIN,
    });
  }
};

export const signup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await ensureAdminUser();
    const { name, email, phone, password, role } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      throw new AppError("Email already in use", 400);
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      phone,
      password: hashed,
      role,
    });

    res.status(201).json({
      success: true,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

export const signin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await ensureAdminUser();
    const { emailOrPhone, password } = req.body;
    const user = await User.findOne({
      $or: [{ email: emailOrPhone.toLowerCase() }, { phone: emailOrPhone }],
    });

    if (!user) {
      throw new AppError("Invalid credentials", 401);
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      throw new AppError("Invalid credentials", 401);
    }

    res.json({
      success: true,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

