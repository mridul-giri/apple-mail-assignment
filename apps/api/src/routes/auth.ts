import express, { Router } from "express";
import { getSession, login, logout } from "../controllers/auth";

export const authRouter = Router();

authRouter.get("/session", getSession);
authRouter.post("/login", express.json({ limit: "1kb" }), login);
authRouter.post("/logout", logout);
