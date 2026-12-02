export interface Hospital {
  hospital_id: number;
  hospital_name: string;
  address: string;
  city: string;
  contact_number: string | null;
}

export interface CreateHospitalRequest {
  hospital_name: string;
  address: string;
  city: string;
  contact_number?: string;
}

export interface Patient {
  patient_id: number;
  user_id: number;
  hospital_id: number;
  patient_name: string;
  room_number: string | null;
  admission_date: string;
  discharge_date: string | null;
  hospital_name?: string;
  city?: string;
}

export interface CreatePatientRequest {
  hospital_id: number;
  patient_name: string;
  room_number?: string | null;
  admission_date: string;
  discharge_date?: string | null;
}

export interface UpdatePatientRequest {
  hospital_id: number;
  patient_name: string;
  room_number?: string | null;
  admission_date: string;
  discharge_date?: string | null;
}

export interface DietPlan {
  diet_id: number;
  patient_id: number;
  prescribed_by: string;
  diet_type: string;
  food_restrictions: string | null;
  instructions: string | null;
  start_date: string;
  end_date: string | null;
}

export interface MealScheduleItem {
  schedule_id: number;
  patient_id: number;
  diet_id: number;
  meal_type: string;
  scheduled_date: string;
  scheduled_time: string;
  order_id?: number | null;
  schedule_status?: string;
}
