import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { authRouter } from "./routes/auth.routes.js";
import { resourceRouter } from "./routes/resource.routes.js";
import { budgetRouter } from "./routes/budget.routes.js";
import { alertRouter } from "./routes/alert.routes.js";
import { recommendationRouter } from "./routes/recommendation.routes.js";
import { dashboardRouter } from "./routes/dashboard.routes.js";
import { errorHandler } from "./middleware/error-handler.js";
import { AppError } from "./utils/app-error.js";

export const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok", service: "cloud-budget-guardian-api" });
});
app.use("/api/auth", authRouter);
app.use("/api/resources", resourceRouter);
app.use("/api/budgets", budgetRouter);
app.use("/api/alerts", alertRouter);
app.use("/api/recommendations", recommendationRouter);
app.use("/api/dashboard", dashboardRouter);
app.use((_request, _response, next) => next(new AppError("Route not found", 404)));
app.use(errorHandler);
