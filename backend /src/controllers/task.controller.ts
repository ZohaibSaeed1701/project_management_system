import { Request, Response, NextFunction } from "express";
import { Task } from "../models/Task";
import { Project } from "../models/Project";
import { AppError } from "../utils/AppError";
import { pushActivity } from "../utils/activityLogger";

export const createTask = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const actor =
      (req.body.createdBy as string | undefined) ||
      (req.body.assignedUsers?.[0] as string | undefined);

    const task = await Task.create({
      ...req.body,
      activityLog: [
        {
          action: "created",
          by: actor,
          at: new Date(),
          meta: {},
        },
      ],
    });

    await Project.findByIdAndUpdate(req.body.project, {
      $addToSet: { tasks: task._id },
    });

    res.status(201).json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
};

export const getTasks = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { project, status, assignedUser, priority } = req.query;
    const filter: Record<string, unknown> = {};

    if (project) filter.project = project;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignedUser) filter.assignedUsers = assignedUser;

    const tasks = await Task.find(filter)
      .populate("assignedUsers", "name email role")
      .populate("project", "name");

    res.json({ success: true, data: tasks });
  } catch (err) {
    next(err);
  }
};

export const getTask = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("assignedUsers", "name email role")
      .populate("project", "name description")
      .populate("activityLog.by", "name email");

    if (!task) throw new AppError("Task not found", 404);

    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
};

export const updateTask = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) throw new AppError("Task not found", 404);

    const updates = req.body;
    const before = task.toObject();
    Object.assign(task, updates);
    await task.save();

    const changed: Record<string, unknown> = {};
    Object.keys(updates).forEach((key) => {
      // @ts-expect-error dynamic compare
      if (before[key] !== updates[key]) {
        changed[key] = updates[key];
      }
    });

    const actor =
      (req.body.updatedBy as string | undefined) ||
      (req.body.assignedUsers?.[0] as string | undefined);

    await pushActivity(task.id, {
      action: "task_updated",
      by: actor,
      meta: { changed },
    });

    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
};

export const deleteTask = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) throw new AppError("Task not found", 404);

    await Project.findByIdAndUpdate(task.project, {
      $pull: { tasks: task._id },
    });
    await task.deleteOne();

    res.json({ success: true, message: "Task deleted" });
  } catch (err) {
    next(err);
  }
};

