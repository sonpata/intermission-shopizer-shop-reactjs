import { toast } from "react-toastify";

/**
 * Thin adapter over react-toastify that keeps the call signature the app (and the
 * redux actions receiving `addToast` as an argument) used with react-toast-notifications:
 *   addToast("Saved", { appearance: "success", autoDismiss: true })
 */
export const addToast = (content, { appearance = "info", autoDismiss = true } = {}) =>
  toast(content, { type: appearance, autoClose: autoDismiss ? 5000 : false });
