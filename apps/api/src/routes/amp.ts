import express, { Router } from "express";
import { rateLimit } from "../abuse/rate-limit";
import { submitAmpRating } from "../controllers/amp";

export const ampRouter = Router();

ampRouter.post("/amp/:token", rateLimit, express.urlencoded({ extended: false, limit: "8kb" }), submitAmpRating);
