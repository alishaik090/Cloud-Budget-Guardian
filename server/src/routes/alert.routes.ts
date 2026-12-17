import { Router } from "express";
import { param } from "express-validator";
import { listAlerts, updateAlert, updateAlertValidation } from "../controllers/alerts.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateRequest } from "../middleware/validate-request.js";

export const alertRouter = Router();

alertRouter.use(authenticate);
alertRouter.get("/", listAlerts);
alertRouter.patch(
  "/:id",
  [param("id").isMongoId().withMessage("Invalid alert id"), ...updateAlertValidation],
  validateRequest,
  updateAlert,
);
