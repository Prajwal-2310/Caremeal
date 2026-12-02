export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export interface OrderItemDetail {
  order_item_id?: number;
  meal_id: number;
  meal_name: string;
  quantity: number;
  price: number | string;
}

export interface BackendOrderRecord {
  order_id: number;
  patient_id: number;
  user_id: number;
  hospital_id: number;
  total_amount: number | string;
  order_status: string;
  order_date: string;
  delivery_user_id?: number | null;
}

export interface DeliveryOrderRecord {
  order_id: number;
  patient_id: number;
  hospital_id: number;
  user_id: number;
  total_amount: number | string;
  order_status: string;
  order_date: string;
  patient_name: string;
  room_number?: string;
  hospital_name: string;
  address: string;
}

export interface CreateOrderPayload {
  patient_id: number;
  schedule_id: number;
  items: Array<{
    meal_id: number;
    quantity: number;
  }>;
}
