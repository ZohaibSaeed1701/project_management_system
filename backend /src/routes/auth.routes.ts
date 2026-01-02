import { Router } from "express";
import { signin, signup } from "../controllers/auth.controller";
import { validate } from "../middleware/validateRequest";
import { signupSchema, signinSchema } from "../validations/auth.validation";

const router = Router();

router.post("/signup", validate(signupSchema), signup);
router.post("/signin", validate(signinSchema), signin);

export default router;

