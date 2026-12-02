import api from "./api";
import type { DietPlan, MealScheduleItem } from "../types/patient.types";

export const dietService = {
  async getMyDietPlans(): Promise<DietPlan[]> {
    const response = await api.get<{
      message: string;
      dietPlans: DietPlan[];
    }>("/diet-plans/my");
    return response.data?.dietPlans || [];
  },

  async getMealSchedules(): Promise<MealScheduleItem[]> {
    const response = await api.get<{
      message: string;
      schedules: MealScheduleItem[];
    }>("/meal-schedules");
    return response.data?.schedules || [];
  },
};

export default dietService;

