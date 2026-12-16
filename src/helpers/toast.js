import { useMemo } from "react";
import toast from "react-hot-toast";

const notify = {
  success: toast.success,
  error: toast.error
};

/**
 * Shows a toast notification.
 * `options.appearance` is "success" | "error" | "warning" | "info".
 */
export const addToast = (message, options = {}) => {
  const show = notify[options.appearance] || toast;
  return show(message);
};

// Hook form of addToast; the returned object is referentially stable.
export const useToasts = () => useMemo(() => ({ addToast }), []);
