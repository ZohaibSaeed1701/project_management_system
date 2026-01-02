import { Router } from "express";
import { getUsers, updateUser, deleteUser } from "../controllers/user.controller";
import { validate } from "../middleware/validateRequest";
import { updateUserSchema } from "../validations/user.validation";

const router = Router();

router.get("/", getUsers);
router.put("/:id", validate(updateUserSchema), updateUser);
router.delete("/:id", deleteUser);

export default router;

