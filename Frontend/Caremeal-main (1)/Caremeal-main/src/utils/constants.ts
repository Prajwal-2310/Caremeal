import type { UserRole } from "../types/auth.types";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:7500/api";

export const APP_ROLES = {
  ADMIN: "Admin",
  USER: "User",
  DELIVERY: "Delivery",
  KITCHEN: "Kitchen",
} as const;

export const ROLE_DASHBOARD_ROUTES: Record<UserRole, string> = {
  Admin: "/admin/dashboard",
  User: "/user/dashboard",
  Delivery: "/delivery/dashboard",
  Kitchen: "/kitchen/dashboard",
};

export const ORDER_STATUSES = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  PREPARING: "preparing",
  OUT_FOR_DELIVERY: "out_for_delivery",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
} as const;

export const MEAL_CATEGORY_IMAGES: Record<string, string> = {
  breakfast:
    "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=700&q=80",
  lunch:
    "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=700&q=80",
  dinner:
    "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=700&q=80",
  juice:
    "https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=700&q=80",
  snacks:
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=80",
  other:
    "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=700&q=80",
};

export const getMealCategoryImage = (category?: string): string => {
  const key = (category || "lunch").toLowerCase();
  return MEAL_CATEGORY_IMAGES[key] || MEAL_CATEGORY_IMAGES.lunch;
};

export const normalizeRole = (role?: string): UserRole => {
  if (!role) return "User";
  const normalized = role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
  if (
    normalized === "Admin" ||
    normalized === "User" ||
    normalized === "Delivery" ||
    normalized === "Kitchen"
  ) {
    return normalized;
  }
  return "User";
};
