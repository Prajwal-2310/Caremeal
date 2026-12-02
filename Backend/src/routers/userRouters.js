import { Router } from "express";
import { registerUser, loginUser, getDeliveryPersonnel, getAllUsers, updateUserStatus } from "../controllers/userController.js";
import { verifyToken, authorizeRole } from "../middleware/authMiddleware.js";

const userRouter = Router();

userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);
userRouter.get("/delivery-personnel", verifyToken, authorizeRole("admin"), getDeliveryPersonnel);
userRouter.get("/", verifyToken, authorizeRole("admin"), getAllUsers);
userRouter.patch("/:id/status", verifyToken, authorizeRole("admin"), updateUserStatus);

export default userRouter;