import { Router } from "express";
import { serveBeacon } from "../controllers/beacon";

export const beaconRouter = Router();

beaconRouter.get("/b/:file", serveBeacon);
