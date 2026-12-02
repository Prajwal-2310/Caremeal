import api from "./api";
import type {
  AuthResponse,
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from "../types/auth.types";
import { normalizeRole } from "../utils/constants";

export type { LoginPayload, RegisterPayload, AuthResponse };

export const login = async (data: LoginPayload): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/users/login", data);
  const { token, user } = response.data;
  const normalizedUser: AuthUser = {
    ...user,
    role: normalizeRole(user?.role || data.role),
  };
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(normalizedUser));
  return {
    ...response.data,
    user: normalizedUser,
  };
};

export const register = async (data: RegisterPayload): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/users/register", data);
  return response.data;
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const getCurrentUser = (): AuthUser | null => {
  try {
    const token = localStorage.getItem("token");
    const rawUser = localStorage.getItem("user");
    if (!token || !rawUser) return null;
    const parsed = JSON.parse(rawUser) as Partial<AuthUser>;
    if (!parsed || !parsed.email) return null;
    return {
      id: Number(parsed.id || 0),
      name: parsed.name || "User",
      email: parsed.email,
      role: normalizeRole(parsed.role),
      phone: parsed.phone,
    };
  } catch {
    return null;
  }
};
