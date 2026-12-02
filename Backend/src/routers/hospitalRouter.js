import { Router } from "express";
import { addHospital } from "../controllers/hospitalController.js";
import { authorizeRole, verifyToken } from "../middleware/authMiddleware.js";
import { getAllHospitals } from "../controllers/hospitalController.js";
import { getById } from "../controllers/hospitalController.js";
import { updateById } from "../controllers/hospitalController.js";
import { deleteHospital } from "../controllers/hospitalController.js";

const hospitalRouter = Router();

hospitalRouter.post("/", verifyToken, authorizeRole("admin"), addHospital);
hospitalRouter.get("/", verifyToken, getAllHospitals);
hospitalRouter.get("/:id", verifyToken, getById);
hospitalRouter.put("/:id", verifyToken, authorizeRole("admin"), updateById);
hospitalRouter.delete("/:id", verifyToken, authorizeRole("admin"), deleteHospital);

export default hospitalRouter;