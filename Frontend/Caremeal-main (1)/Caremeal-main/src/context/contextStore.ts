import { createContext } from "react";
import type { AlertColor } from "@mui/material";
import type { AuthUser, UserRole } from "../types/auth.types";

export interface AuthContextProps {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string, role: UserRole) => Promise<AuthUser>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export interface FoodItem {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  calories?: number;
  protein?: number;
  carbs?: number;
  image?: string;
  kitchen_id?: number;
  kitchen_name?: string;
  dietary_tags?: string;
}

export interface CartItem extends FoodItem {
  quantity: number;
}

export interface CartContextType {
  cart: CartItem[];
  addToCart: (food: FoodItem) => void;
  increaseQuantity: (id: number) => void;
  decreaseQuantity: (id: number) => void;
  removeFromCart: (id: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

export const CartContext = createContext<CartContextType | undefined>(undefined);

export interface ToastContextType {
  showToast: (message: string, severity?: AlertColor) => void;
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
  showInfo: (message: string) => void;
}

export const ToastContext = createContext<ToastContextType | undefined>(
  undefined
);

