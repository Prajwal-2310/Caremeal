import { Router } from "express";

import { addDietPlan } from "../controllers/diet_planController.js";
import { verifyToken, authorizeRole } from "../middleware/authMiddleware.js";
import { getAllDietPlans } from "../controllers/diet_planController.js";
import { getMyDietPlans } from "../controllers/diet_planController.js";
import { updateDietPlan } from "../controllers/diet_planController.js";
import { deleteDietPlan } from "../controllers/diet_planController.js";

const diet_planRouter = Router();

diet_planRouter.post("/", verifyToken, authorizeRole("admin"), addDietPlan);
diet_planRouter.get("/", verifyToken, authorizeRole("admin"), getAllDietPlans);
diet_planRouter.get("/:id", verifyToken, authorizeRole("user", "admin"), getMyDietPlans);
diet_planRouter.put("/:id", verifyToken, authorizeRole("admin"), updateDietPlan);
diet_planRouter.delete("/:id", verifyToken, authorizeRole("admin"), deleteDietPlan);

export default diet_planRouter;

