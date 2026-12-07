import { Router } from "express";
import { rateLimit } from "../abuse/rate-limit";
import { serveBeacon } from "../controllers/beacon";

export const beaconRouter = Router();

beaconRouter.get("/b/:file", rateLimit, serveBeacon);
