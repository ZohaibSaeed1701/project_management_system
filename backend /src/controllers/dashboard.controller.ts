import { Request, Response, NextFunction } from "express";
import { Project } from "../models/Project";
import { Task } from "../models/Task";
import { User } from "../models/User";

export const getSummary = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const [projects, tasks, users] = await Promise.all([
      Project.find().populate("tasks").populate("assignedUsers", "name email"),
      Task.find().populate("assignedUsers", "name email").populate("project", "name"),
      User.find().select("name email role status"),
    ]);

    const totals = {
      projects: projects.length,
      tasks: tasks.length,
      completedTasks: tasks.filter((t) => t.status === "completed").length,
      inProgressTasks: tasks.filter((t) => t.status === "in_progress").length,
      todoTasks: tasks.filter((t) => t.status === "todo").length,
      team: users.length,
    };

    res.json({
      success: true,
      data: {
        totals,
        projects,
        tasks,
        users,
      },
    });
  } catch (err) {
    next(err);
  }
};

