import api from "./api";
import type { CreateKitchenRequest, KitchenRecord } from "../types/kitchen.types";

export const kitchenService = {
  async getAllKitchens(): Promise<KitchenRecord[]> {
    const response = await api.get<{ message: string; kitchens: KitchenRecord[] }>(
      "/kitchens"
    );
    return response.data?.kitchens || [];
  },

  async createKitchen(data: CreateKitchenRequest): Promise<void> {
    await api.post("/kitchens", data);
  },

  async updateKitchen(
    kitchenId: number,
    data: CreateKitchenRequest
  ): Promise<void> {
    await api.put(`/kitchens/${kitchenId}`, data);
  },

  async deleteKitchen(kitchenId: number): Promise<void> {
    await api.delete(`/kitchens/${kitchenId}`);
  },
};

export default kitchenService;

