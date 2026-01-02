import mongoose, { Document, Schema, Types } from "mongoose";

export interface ActivityEvent {
  action: string;
  by?: Types.ObjectId | string;
  at: Date;
  meta?: Record<string, unknown>;
}

export interface TaskDocument extends Document {
  name: string;
  description?: string;
  priority?: "low" | "medium" | "high";
  status: "todo" | "in_progress" | "completed";
  assignedUsers: Types.ObjectId[];
  project: Types.ObjectId;
  deadline?: Date;
  activityLog: ActivityEvent[];
  createdAt: Date;
  updatedAt: Date;
}

const activitySchema = new Schema<ActivityEvent>(
  {
    action: { type: String, required: true },
    by: { type: Schema.Types.Mixed, required: false },
    at: { type: Date, default: Date.now },
    meta: { type: Schema.Types.Mixed },
  },
  { _id: false }
);

const taskSchema = new Schema<TaskDocument>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    status: {
      type: String,
      enum: ["todo", "in_progress", "completed"],
      default: "todo",
    },
    assignedUsers: [{ type: Schema.Types.ObjectId, ref: "User" }],
    project: { type: Schema.Types.ObjectId, ref: "Project", required: true },
    deadline: { type: Date },
    activityLog: { type: [activitySchema], default: [] },
  },
  { timestamps: true }
);

export const Task = mongoose.model<TaskDocument>("Task", taskSchema);

