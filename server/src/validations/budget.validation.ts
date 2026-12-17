import { body, param } from "express-validator";

export const budgetIdValidation = [param("id").isMongoId().withMessage("Invalid budget id")];

export const createBudgetValidation = [
  body("month").isString().matches(/^\d{4}-(0[1-9]|1[0-2])$/).withMessage("Month must use YYYY-MM format"),
  body("budgetLimit").isFloat({ min: 0.01 }).withMessage("Budget limit must be greater than zero").toFloat(),
];

export const updateBudgetValidation = [
  body("month").optional().isString().matches(/^\d{4}-(0[1-9]|1[0-2])$/).withMessage("Month must use YYYY-MM format"),
  body("budgetLimit").optional().isFloat({ min: 0.01 }).withMessage("Budget limit must be greater than zero").toFloat(),
];
