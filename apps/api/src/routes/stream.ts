import { Router } from "express";
import { streamChanges } from "../controllers/stream";

export const streamRouter = Router();

streamRouter.get("/stream", streamChanges);
