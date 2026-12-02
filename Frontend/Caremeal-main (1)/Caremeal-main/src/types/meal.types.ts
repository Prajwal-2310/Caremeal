export interface MealRecord {
  meal_id: number;
  kitchen_id: number;
  meal_name: string;
  category: string;
  description?: string | null;
  dietary_tags?: string | null;
  price: number | string;
  availability: number; // 1 = available, 0 = unavailable
}

export interface CreateMealRequest {
  kitchen_id: number;
  meal_name: string;
  category: string;
  description?: string | null;
  dietary_tags?: string | null;
  price: number;
  availability: number;
}

export type UpdateMealRequest = Partial<CreateMealRequest>;
