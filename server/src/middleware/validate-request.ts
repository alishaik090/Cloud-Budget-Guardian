import type { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";
import { AppError } from "../utils/app-error.js";

export function validateRequest(_request: Request, _response: Response, next: NextFunction): void {
  const errors = validationResult(_request);
  if (!errors.isEmpty()) {
    next(
      new AppError(
        "Request validation failed",
        400,
        errors.array().map((error) => ({
          field: "path" in error ? error.path : "body",
          message: error.msg,
        })),
      ),
    );
    return;
  }
  next();
}
