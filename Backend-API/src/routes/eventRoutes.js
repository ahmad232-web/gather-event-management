import { Router } from "express";
import eventController from "../controllers/eventController.js";

const eventRoutes = Router();

eventRoutes.get("/", eventController.list);
eventRoutes.post("/", eventController.create);
eventRoutes.get("/:id", eventController.get);
eventRoutes.patch("/:id", eventController.update);
eventRoutes.delete("/:id", eventController.delete);

export default eventRoutes;
