import api from "./api";
import type { CreateHospitalRequest, Hospital } from "../types/patient.types";

export const hospitalService = {
  async getAllHospitals(): Promise<Hospital[]> {
    const response = await api.get<{ message: string; hospitals: Hospital[] }>(
      "/hospitals"
    );
    return response.data?.hospitals || [];
  },

  async createHospital(data: CreateHospitalRequest): Promise<void> {
    await api.post("/hospitals", data);
  },

  async updateHospital(
    hospitalId: number,
    data: CreateHospitalRequest
  ): Promise<void> {
    await api.put(`/hospitals/${hospitalId}`, data);
  },

  async deleteHospital(hospitalId: number): Promise<void> {
    await api.delete(`/hospitals/${hospitalId}`);
  },
};

export default hospitalService;

