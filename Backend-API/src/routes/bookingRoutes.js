import { Router } from "express";
import bookingController from "../controllers/bookingController.js";

const bookingRoutes = Router();

bookingRoutes.get("/", bookingController.list);
bookingRoutes.post("/", bookingController.create);
bookingRoutes.get("/:id", bookingController.get);
bookingRoutes.patch("/:id", bookingController.update);
bookingRoutes.delete("/:id", bookingController.delete);

export default bookingRoutes;
