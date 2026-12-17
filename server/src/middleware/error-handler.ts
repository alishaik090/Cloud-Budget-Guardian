import type { ErrorRequestHandler } from "express";
import mongoose from "mongoose";
import { AppError } from "../utils/app-error.js";

export const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      error: { message: error.message, ...(error.details ? { details: error.details } : {}) },
    });
    return;
  }

  if (error instanceof mongoose.Error.ValidationError) {
    response.status(400).json({ error: { message: "Request validation failed" } });
    return;
  }
  if (error instanceof mongoose.Error.CastError) {
    response.status(400).json({ error: { message: "Invalid identifier" } });
    return;
  }
  if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
    response.status(409).json({ error: { message: "A record with that value already exists" } });
    return;
  }

  console.error("Unhandled API error", error);
  response.status(500).json({ error: { message: "Internal server error" } });
};
