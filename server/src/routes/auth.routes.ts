import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { login, profile, register } from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateRequest } from "../middleware/validate-request.js";
import { loginValidation, registerValidation } from "../validations/auth.validation.js";

export const authRouter = Router();

export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

authRouter.post("/register", authRateLimit, registerValidation, validateRequest, register);
authRouter.post("/login", authRateLimit, loginValidation, validateRequest, login);
authRouter.get("/profile", authenticate, profile);
