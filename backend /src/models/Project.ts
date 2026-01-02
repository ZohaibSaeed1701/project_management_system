import mongoose, { Document, Schema, Types } from "mongoose";

export interface ProjectDocument extends Document {
  name: string;
  description?: string;
  startDate?: Date;
  endDate?: Date;
  assignedUsers: Types.ObjectId[];
  tasks: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<ProjectDocument>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    startDate: { type: Date },
    endDate: { type: Date },
    assignedUsers: [
      { type: Schema.Types.ObjectId, ref: "User", required: false },
    ],
    tasks: [{ type: Schema.Types.ObjectId, ref: "Task" }],
  },
  { timestamps: true }
);

export const Project = mongoose.model<ProjectDocument>(
  "Project",
  projectSchema
);

