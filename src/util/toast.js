import toast from "react-hot-toast";

// Keeps the `addToast(message, { appearance })` call shape used throughout the app.
export const addToast = (message, { appearance } = {}) => {
  const show = toast[appearance] || toast;
  show(message);
};
