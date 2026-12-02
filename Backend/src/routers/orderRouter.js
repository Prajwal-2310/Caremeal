
import { Router } from "express";
import { verifyToken, authorizeRole } from "../middleware/authMiddleware.js";
import { addOrder, getAllOrders, getOrderById, updateOrderStatus, assignDeliveryPerson, getOrderItems, cancelOrder, getAssignedDeliveries, getDeliveryDetails } from "../controllers/orderController.js";

const orderRouter = Router();

orderRouter.post("/", verifyToken, authorizeRole("user"), addOrder);
orderRouter.get("/", verifyToken, authorizeRole("admin", "user", "delivery"), getAllOrders);


orderRouter.get("/my-deliveries", verifyToken, authorizeRole("delivery"), getAssignedDeliveries);

orderRouter.get("/:id/delivery-details", verifyToken, authorizeRole("delivery"), getDeliveryDetails);
orderRouter.get("/:id/items", verifyToken, authorizeRole("admin", "user", "delivery"), getOrderItems);


orderRouter.get("/:id", verifyToken, authorizeRole("admin", "user", "delivery"), getOrderById);

orderRouter.patch("/:id/status", verifyToken, authorizeRole("admin", "delivery"), updateOrderStatus);
orderRouter.patch("/:id/assign-delivery", verifyToken, authorizeRole("admin"), assignDeliveryPerson);
orderRouter.patch("/:id/cancel", verifyToken, authorizeRole("admin", "user"), cancelOrder);

export default orderRouter;
