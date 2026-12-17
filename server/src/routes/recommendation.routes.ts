import { Router } from "express";
import { listRecommendations } from "../controllers/recommendations.controller.js";
import { authenticate } from "../middleware/authenticate.js";

export const recommendationRouter = Router();

recommendationRouter.use(authenticate);
recommendationRouter.get("/", listRecommendations);
