export type Role = "admin" | "project_manager" | "developer";

export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
}

