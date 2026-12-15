import { Router } from "express";
import { authorizeRoles } from "../middleware/authMiddleware.js";
import workerController from "../controllers/workerController.js";

const workerRoutes = Router();

workerRoutes.use(authorizeRoles("admin"));
workerRoutes.get("/", workerController.list);
workerRoutes.post("/", workerController.create);
workerRoutes.get("/:id", workerController.get);
workerRoutes.patch("/:id", workerController.update);
workerRoutes.delete("/:id", workerController.delete);

export default workerRoutes;
