import { Router } from "express";
import { createBudget, deleteBudget, listBudgets, updateBudget } from "../controllers/budgets.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateRequest } from "../middleware/validate-request.js";
import { budgetIdValidation, createBudgetValidation, updateBudgetValidation } from "../validations/budget.validation.js";

export const budgetRouter = Router();

budgetRouter.use(authenticate);
budgetRouter.get("/", listBudgets);
budgetRouter.post("/", createBudgetValidation, validateRequest, createBudget);
budgetRouter.put("/:id", [...budgetIdValidation, ...updateBudgetValidation], validateRequest, updateBudget);
budgetRouter.delete("/:id", budgetIdValidation, validateRequest, deleteBudget);
