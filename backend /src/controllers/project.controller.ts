import { Request, Response, NextFunction } from "express";
import { Project } from "../models/Project";
import { Task } from "../models/Task";
import { AppError } from "../utils/AppError";

export const createProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const project = await Project.create({
      ...req.body,
      tasks: [],
    });
    res.status(201).json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
};

export const getProjects = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const projects = await Project.find({})
      .populate("assignedUsers", "name email role")
      .populate("tasks");

    res.json({ success: true, data: projects });
  } catch (err) {
    next(err);
  }
};

export const getProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("assignedUsers", "name email role")
      .populate({
        path: "tasks",
        populate: { path: "assignedUsers", select: "name email role" },
      });

    if (!project) {
      throw new AppError("Project not found", 404);
    }

    res.json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
};

export const updateProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    )
      .populate("assignedUsers", "name email role")
      .populate("tasks");

    if (!project) {
      throw new AppError("Project not found", 404);
    }

    res.json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
};

export const deleteProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      throw new AppError("Project not found", 404);
    }

    await Task.deleteMany({ project: project._id });
    await project.deleteOne();

    res.json({ success: true, message: "Project deleted" });
  } catch (err) {
    next(err);
  }
};

