import api from "./api";
import type { AccountStatus, DeliveryStaffUser, UserRecord } from "../types/user.types";

export const userService = {
  async getAllUsers(): Promise<UserRecord[]> {
    const response = await api.get<{ message: string; users: UserRecord[] }>("/users");
    return response.data?.users || [];
  },

  async getDeliveryPersonnel(): Promise<DeliveryStaffUser[]> {
    const response = await api.get<{
      message: string;
      deliveryUsers: DeliveryStaffUser[];
    }>("/users/delivery-personnel");
    return response.data?.deliveryUsers || [];
  },

  async updateUserStatus(userId: number, status: AccountStatus): Promise<void> {
    await api.patch(`/users/${userId}/status`, { status });
  },
};

export default userService;

