export type KitchenStatus = "pending" | "approved" | "rejected";

export interface KitchenRecord {
  kitchen_id: number;
  kitchen_name: string;
  contact_number?: string;
  address: string;
  status: KitchenStatus;
}

export interface CreateKitchenRequest {
  kitchen_name: string;
  contact_number?: string;
  address: string;
  status: KitchenStatus;
}

