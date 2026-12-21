import { toast } from "react-toastify";

// Thin adapter that keeps the old react-toast-notifications call shape
// (addToast(message, { appearance, autoDismiss })) so call sites and the
// cart/wishlist actions that receive addToast as an argument stay unchanged.
const LEVELS = ["success", "error", "warning", "info"];

export const addToast = (message, options = {}) => {
  const { appearance = "info", autoDismiss = false } = options;
  const level = LEVELS.includes(appearance) ? appearance : "info";
  toast[level](message, { autoClose: autoDismiss ? 5000 : false });
};

export const useToasts = () => ({ addToast });
