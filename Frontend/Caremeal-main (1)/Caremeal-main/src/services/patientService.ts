import api from "./api";
import type {
  Patient,
  CreatePatientRequest,
  UpdatePatientRequest,
  Hospital,
} from "../types/patient.types";

export const patientService = {
  // Retrieve patients belonging to the authenticated customer
  async getMyPatients(): Promise<Patient[]> {
    const response = await api.get<{ message: string; patients: Patient[] }>(
      "/patients"
    );
    return response.data.patients || [];
  },

  // Retrieve a specific patient by ID
  async getPatientById(id: number): Promise<Patient> {
    const response = await api.get<{ message: string; patient: Patient }>(
      `/patients/${id}`
    );
    return response.data.patient;
  },

  // Create a new patient
  async createPatient(
    data: CreatePatientRequest
  ): Promise<{ message: string; PatientId: number }> {
    const response = await api.post<{
      message: string;
      PatientId: number;
    }>("/patients", data);
    return response.data;
  },

  // Update an existing patient
  async updatePatient(
    id: number,
    data: UpdatePatientRequest
  ): Promise<{ message: string; patientId: number | string }> {
    const response = await api.put<{
      message: string;
      patientId: number | string;
    }>(`/patients/${id}`, data);
    return response.data;
  },

  // Delete/Discharge a patient
  async deletePatient(id: number): Promise<{ message: string }> {
    const response = await api.delete<{ message: string }>(`/patients/${id}`);
    return response.data;
  },

  // Retrieve list of partner hospitals for selection
  async getHospitals(): Promise<Hospital[]> {
    const response = await api.get<{
      message: string;
      hospitals: Hospital[];
    }>("/hospitals");
    return response.data.hospitals || [];
  },
};

export default patientService;
