export type Role = "admin" | "project_manager" | "developer";

export const Roles = {
  ADMIN: "admin",
  PROJECT_MANAGER: "project_manager",
  DEVELOPER: "developer",
} as const;

