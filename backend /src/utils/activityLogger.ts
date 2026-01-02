import { Task, ActivityEvent } from "../models/Task";

export const pushActivity = async (
  taskId: string,
  event: Omit<ActivityEvent, "at">
) => {
  await Task.findByIdAndUpdate(taskId, {
    $push: { activityLog: { ...event, at: new Date() } },
  });
};

