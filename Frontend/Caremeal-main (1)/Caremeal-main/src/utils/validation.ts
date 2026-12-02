export const validateEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

export const validatePhone = (phone: string): boolean => {
  const digits = phone.replace(/[\s\-()]/g, "");
  return /^\+?\d{10,15}$/.test(digits);
};

export const validatePassword = (password: string): boolean => {
  return password.length >= 8;
};

export const extractApiErrorMessage = (
  err: unknown,
  fallback = "An unexpected error occurred. Please try again."
): string => {
  if (err && typeof err === "object" && "response" in err) {
    const axiosErr = err as {
      response?: {
        status?: number;
        data?: { message?: string; Message?: string; error?: string };
      };
      message?: string;
    };
    const data = axiosErr.response?.data;
    if (data?.message) return data.message;
    if (data?.Message) return data.Message;
    if (data?.error) return data.error;
    if (axiosErr.response?.status === 401) {
      return "Your session has expired or credentials are invalid.";
    }
    if (axiosErr.response?.status === 403) {
      return "You do not have permission to perform this action.";
    }
  }
  if (err instanceof Error && err.message) {
    if (err.message.toLowerCase().includes("network error")) {
      return "Unable to reach the backend server. Please verify the API server is running.";
    }
    return err.message;
  }
  return fallback;
};
