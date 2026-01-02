import { Router } from "express";
import {
  createProject,
  getProject,
  getProjects,
  updateProject,
  deleteProject,
} from "../controllers/project.controller";
import { validate } from "../middleware/validateRequest";
import {
  createProjectSchema,
  updateProjectSchema,
} from "../validations/project.validation";

const router = Router();

router.post("/", validate(createProjectSchema), createProject);
router.get("/", getProjects);
router.get("/:id", getProject);
router.put("/:id", validate(updateProjectSchema), updateProject);
router.delete("/:id", deleteProject);

export default router;

