import { Router } from "express";
import { checkHealth } from "../controllers/health";

export const healthRouter = Router();

healthRouter.get("/health", checkHealth);
