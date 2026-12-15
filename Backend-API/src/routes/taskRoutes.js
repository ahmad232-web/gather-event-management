import { Router } from "express";
import { authorizeRoles } from "../middleware/authMiddleware.js";
import taskController from "../controllers/taskController.js";

const taskRoutes = Router();

taskRoutes.get("/", taskController.list);
taskRoutes.post("/", taskController.create);
taskRoutes.patch("/:id/complete", authorizeRoles("worker"), taskController.complete);
taskRoutes.get("/:id", taskController.get);
taskRoutes.patch("/:id", taskController.update);
taskRoutes.delete("/:id", taskController.delete);

export default taskRoutes;
