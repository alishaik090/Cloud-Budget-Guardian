import { Router } from "express";
import { createResource, deleteResource, getResource, listResources, updateResource } from "../controllers/resources.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateRequest } from "../middleware/validate-request.js";
import { createResourceValidation, resourceIdValidation, updateResourceValidation } from "../validations/resource.validation.js";

export const resourceRouter = Router();

resourceRouter.use(authenticate);
resourceRouter.get("/", listResources);
resourceRouter.post("/", createResourceValidation, validateRequest, createResource);
resourceRouter.get("/:id", resourceIdValidation, validateRequest, getResource);
resourceRouter.put("/:id", [...resourceIdValidation, ...updateResourceValidation], validateRequest, updateResource);
resourceRouter.delete("/:id", resourceIdValidation, validateRequest, deleteResource);
