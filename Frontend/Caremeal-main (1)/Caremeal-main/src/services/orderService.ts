import api from "./api";
import type {
  BackendOrderRecord,
  CreateOrderPayload,
  DeliveryOrderRecord,
  OrderItemDetail,
} from "../types/order.types";

export const getAllOrders = async (): Promise<BackendOrderRecord[]> => {
  const response = await api.get<{
    message: string;
    orders: BackendOrderRecord[];
  }>("/orders");
  return response.data?.orders || [];
};

export const getOrderItems = async (
  orderId: number | string
): Promise<OrderItemDetail[]> => {
  const response = await api.get<{
    message: string;
    orderItems: OrderItemDetail[];
  }>(`/orders/${orderId}/items`);
  return response.data?.orderItems || [];
};

export const createOrder = async (
  payload: CreateOrderPayload
): Promise<{ message: string; orderId: number }> => {
  const response = await api.post<{ message: string; orderId: number }>(
    "/orders",
    payload
  );
  return response.data;
};

export const cancelOrder = async (orderId: number | string): Promise<void> => {
  await api.patch(`/orders/${orderId}/cancel`);
};

export const updateOrderStatus = async (
  orderId: number | string,
  orderStatus: string
): Promise<void> => {
  await api.patch(`/orders/${orderId}/status`, { order_status: orderStatus });
};

export const assignDelivery = async (
  orderId: number | string,
  deliveryUserId: number
): Promise<void> => {
  await api.patch(`/orders/${orderId}/assign-delivery`, {
    delivery_user_id: deliveryUserId,
  });
};

export const getMyDeliveries = async (): Promise<DeliveryOrderRecord[]> => {
  const response = await api.get<{
    message: string;
    deliveries: DeliveryOrderRecord[];
  }>("/orders/my-deliveries");
  return response.data?.deliveries || [];
};

export const getDeliveryDetails = async (
  orderId: number | string
): Promise<{
  order: DeliveryOrderRecord;
  items: OrderItemDetail[];
}> => {
  const response = await api.get<{
    message: string;
    order: DeliveryOrderRecord;
    items: OrderItemDetail[];
  }>(`/orders/${orderId}/delivery-details`);
  return {
    order: response.data.order,
    items: response.data.items || [],
  };
};

export const orderService = {
  getAllOrders,
  getOrderItems,
  createOrder,
  cancelOrder,
  updateOrderStatus,
  assignDelivery,
  getMyDeliveries,
  getDeliveryDetails,
};

export default orderService;
