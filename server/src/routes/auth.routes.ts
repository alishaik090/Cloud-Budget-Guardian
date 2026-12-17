import { Router } from "express";
import { login, profile, register } from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateRequest } from "../middleware/validate-request.js";
import { loginValidation, registerValidation } from "../validations/auth.validation.js";

export const authRouter = Router();

authRouter.post("/register", registerValidation, validateRequest, register);
authRouter.post("/login", loginValidation, validateRequest, login);
authRouter.get("/profile", authenticate, profile);
