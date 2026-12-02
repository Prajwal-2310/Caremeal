import { Router } from "express";
import { addKitchen } from "../controllers/kitchenController.js";
import { authorizeRole, verifyToken } from "../middleware/authMiddleware.js";
import { getAllKitchens } from "../controllers/kitchenController.js";
import { getKitchenById } from "../controllers/kitchenController.js";
import { updateKitchen } from "../controllers/kitchenController.js";
import { deleteKitchen } from "../controllers/kitchenController.js";

const kitchenRouter = Router();

kitchenRouter.post("/", verifyToken, authorizeRole("admin"), addKitchen);
kitchenRouter.get("/", verifyToken, authorizeRole("admin", "user", "delivery"), getAllKitchens);
kitchenRouter.get("/:id", verifyToken, authorizeRole("admin", "user", "delivery"), getKitchenById);
kitchenRouter.put("/:id", verifyToken, authorizeRole("admin"), updateKitchen);
kitchenRouter.delete("/:id", verifyToken, authorizeRole("admin"), deleteKitchen);

export default kitchenRouter;

