import mongoose, { Document, Schema } from "mongoose";
import { Roles, Role } from "../types/roles";

export interface UserAttrs {
  name: string;
  email: string;
  phone?: string;
  password: string;
  role: Role;
  status?: "active" | "inactive";
}

export interface UserDocument extends Document, UserAttrs {
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String, trim: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: [Roles.ADMIN, Roles.PROJECT_MANAGER, Roles.DEVELOPER],
      required: true,
      default: Roles.DEVELOPER,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  { timestamps: true }
);

export const User = mongoose.model<UserDocument>("User", userSchema);

