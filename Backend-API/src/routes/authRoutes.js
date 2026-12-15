import { Router } from "express";
import authController from "../controllers/authController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const authRoutes = Router();

authRoutes.post("/login", authController.login);
authRoutes.post("/logout", authenticate, authController.logout);
authRoutes.get("/me", authenticate, authController.currentUser);

export default authRoutes;
