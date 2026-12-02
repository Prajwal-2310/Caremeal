import express from "express";
import { addMealSchedule } from "../controllers/mealScheduleController.js";
import { verifyToken, authorizeRole } from "../middleware/authMiddleware.js";
import { getAllMealSchedules } from "../controllers/mealScheduleController.js";
import { getMealScheduleById } from "../controllers/mealScheduleController.js";
import { updateMealSchedule } from "../controllers/mealScheduleController.js";
import { deleteMealSchedule } from "../controllers/mealScheduleController.js";

const mealScheduleRouter = express.Router();

mealScheduleRouter.post("/", verifyToken, authorizeRole("admin"), addMealSchedule);
mealScheduleRouter.get("/", verifyToken, authorizeRole("admin", "user", "delivery"), getAllMealSchedules);
mealScheduleRouter.get("/:id", verifyToken, authorizeRole("admin", "user", "delivery"), getMealScheduleById);
mealScheduleRouter.put("/:id", verifyToken, authorizeRole("admin"), updateMealSchedule);
mealScheduleRouter.delete("/:id", verifyToken, authorizeRole("admin"), deleteMealSchedule);

export default mealScheduleRouter;