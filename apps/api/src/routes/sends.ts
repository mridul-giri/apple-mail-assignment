import express, { Router } from "express";
import { createSend, getSend, listProducts, listSends, previewSendEmail } from "../controllers/sends";

export const sendsRouter = Router();

sendsRouter.get("/products", listProducts);
sendsRouter.get("/sends", listSends);
sendsRouter.get("/sends/:id", getSend);
sendsRouter.get("/sends/:id/email", previewSendEmail);
sendsRouter.post("/sends", express.json({ limit: "2kb" }), createSend);
