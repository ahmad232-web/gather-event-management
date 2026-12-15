import { Router } from "express";
import dashboardController from "../controllers/dashboardController.js";

const dashboardRoutes = Router();

dashboardRoutes.get("/", dashboardController);

export default dashboardRoutes;
