import api from "./api";
import type {
  CreateMealRequest,
  MealRecord,
  UpdateMealRequest,
} from "../types/meal.types";

export const getAllMeals = async (): Promise<MealRecord[]> => {
  const response = await api.get<{ message: string; meals: MealRecord[] }>(
    "/meals"
  );
  return response.data?.meals || [];
};

export const getMealById = async (id: number | string): Promise<MealRecord> => {
  const response = await api.get<{ message: string; meal?: MealRecord } & Partial<MealRecord>>(
    `/meals/${id}`
  );
  return response.data?.meal || (response.data as MealRecord);
};

export const createMeal = async (meal: CreateMealRequest): Promise<void> => {
  await api.post("/meals", meal);
};

export const updateMeal = async (
  id: number | string,
  meal: UpdateMealRequest
): Promise<void> => {
  await api.put(`/meals/${id}`, meal);
};

export const deleteMeal = async (id: number | string): Promise<void> => {
  await api.delete(`/meals/${id}`);
};

export const mealService = {
  getAllMeals,
  getMealById,
  createMeal,
  updateMeal,
  deleteMeal,
};

export default mealService;
