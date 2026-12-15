import { Router } from "express";
import clientController from "../controllers/clientController.js";

const clientRoutes = Router();

clientRoutes.get("/", clientController.list);
clientRoutes.post("/", clientController.create);
clientRoutes.get("/:id", clientController.get);
clientRoutes.patch("/:id", clientController.update);
clientRoutes.delete("/:id", clientController.delete);

export default clientRoutes;