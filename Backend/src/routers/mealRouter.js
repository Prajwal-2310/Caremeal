import { Router } from "express";
import { authorizeRole, verifyToken } from "../middleware/authMiddleware.js";
import { addMeal } from "../controllers/mealController.js";
import { getAllMeals } from "../controllers/mealController.js";
import { getMealById } from "../controllers/mealController.js";
import { updateMeal } from "../controllers/mealController.js";
import { deleteMeal } from "../controllers/mealController.js";

const mealRouter = Router();

mealRouter.post("/", verifyToken, authorizeRole("admin"), addMeal);
mealRouter.get("/", verifyToken, authorizeRole("admin", "user", "delivery"), getAllMeals);
mealRouter.get("/:id", verifyToken, authorizeRole("admin", "user", "delivery"), getMealById);
mealRouter.put("/:id", verifyToken, authorizeRole("admin"), updateMeal);
mealRouter.delete("/:id", verifyToken, authorizeRole("admin"), deleteMeal);

export default mealRouter;