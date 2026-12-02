export type AccountStatus = "active" | "inactive";

export interface UserRecord {
  user_id: number;
  name: string;
  email: string;
  phone?: string;
  role: string;
  status: AccountStatus;
  created_at?: string;
}

export interface DeliveryStaffUser {
  user_id: number;
  name: string;
  email: string;
  phone?: string;
  role?: string;
  status: AccountStatus;
}

export interface Patient {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: "User";
}
