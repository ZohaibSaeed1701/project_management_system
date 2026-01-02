import { Request, Response, NextFunction } from "express";
import { User } from "../models/User";
import { Task } from "../models/Task";
import { Project } from "../models/Project";
import { AppError } from "../utils/AppError";

export const getUsers = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const users = await User.find().select("-password").lean();
    const withCounts = await Promise.all(
      users.map(async (u) => {
        const [taskCount, projectCount] = await Promise.all([
          Task.countDocuments({ assignedUsers: u._id }),
          Project.countDocuments({ assignedUsers: u._id }),
        ]);
        return { ...u, taskCount, projectCount };
      })
    );
    res.json({ success: true, data: withCounts });
  } catch (err) {
    next(err);
  }
};

export const updateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) throw new AppError("User not found", 404);

    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

export const deleteUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) throw new AppError("User not found", 404);

    await Task.updateMany(
      { assignedUsers: user._id },
      { $pull: { assignedUsers: user._id } }
    );
    await Project.updateMany(
      { assignedUsers: user._id },
      { $pull: { assignedUsers: user._id } }
    );

    await user.deleteOne();
    res.json({ success: true, message: "User deleted" });
  } catch (err) {
    next(err);
  }
};

