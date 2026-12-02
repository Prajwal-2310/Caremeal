import {
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import {
  login as apiLogin,
  logout as apiLogout,
  getCurrentUser,
} from "../services/authService";
import type { UserRole, AuthUser } from "../types/auth.types";
import { normalizeRole } from "../utils/constants";
import { AuthContext } from "./contextStore";

export type User = AuthUser;

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = getCurrentUser();
    if (!storedUser) return null;
    return {
      ...storedUser,
      role: normalizeRole(storedUser.role),
    };
  });
  const [loading, setLoading] = useState(false);

  const logout = useCallback(() => {
    apiLogout();
    setUser(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
    };
    window.addEventListener("caremeal:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("caremeal:unauthorized", handleUnauthorized);
    };
  }, []);

  const login = async (
    email: string,
    password: string,
    role: UserRole
  ): Promise<User> => {
    setLoading(true);
    try {
      const data = await apiLogin({ email, password, role });
      const normalizedUser: User = {
        ...data.user,
        role: normalizeRole(data.user.role || role),
      };
      setUser(normalizedUser);
      return normalizedUser;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
