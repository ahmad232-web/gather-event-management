import { Router } from "express";
import {
  authenticate,
  authorizeWorkspaceAccess,
} from "./middleware/authMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import clientRoutes from "./routes/clientRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import workerRoutes from "./routes/workerRoutes.js";

const routes = Router();

routes.use("/auth", authRoutes);
routes.use(authenticate);
routes.use(authorizeWorkspaceAccess);

routes.use("/clients", clientRoutes);
routes.use("/workers", workerRoutes);
routes.use("/events", eventRoutes);
routes.use("/bookings", bookingRoutes);
routes.use("/tasks", taskRoutes);
routes.use("/dashboard", dashboardRoutes);

export default routes;
