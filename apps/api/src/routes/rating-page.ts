import express, { Router } from "express";
import { showRatingPage, submitRating } from "../controllers/rating-page";

export const ratingPageRouter = Router();

ratingPageRouter.get("/r/:token", showRatingPage);
ratingPageRouter.post("/r/:token", express.urlencoded({ extended: false, limit: "2kb" }), submitRating);
