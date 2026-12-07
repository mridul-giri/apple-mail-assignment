import express, { Router } from "express";
import { rateLimit } from "../abuse/rate-limit";
import { showRatingPage, submitRating } from "../controllers/rating-page";

export const ratingPageRouter = Router();

ratingPageRouter.get("/r/:token", rateLimit, showRatingPage);
ratingPageRouter.post("/r/:token", rateLimit, express.urlencoded({ extended: false, limit: "2kb" }), submitRating);
