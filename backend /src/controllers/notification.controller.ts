import { Request, Response, NextFunction } from "express";

export const listNotifications = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    res.json({ success: true, data: [] });
  } catch (err) {
    next(err);
  }
};

