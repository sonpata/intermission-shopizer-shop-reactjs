import { toast } from "react-toastify";
import { addToast, useToasts } from "./toast";

vi.mock("react-toastify", () => ({
  toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() }
}));

describe("toast adapter", () => {
  it("maps appearance to the matching react-toastify call", () => {
    addToast("saved", { appearance: "success", autoDismiss: true });
    expect(toast.success).toHaveBeenCalledWith("saved", { autoClose: 5000 });
    addToast("bad", { appearance: "error", autoDismiss: true });
    expect(toast.error).toHaveBeenCalledWith("bad", { autoClose: 5000 });
  });

  it("keeps the toast open without autoDismiss and falls back to info", () => {
    addToast("sticky", { appearance: "warning" });
    expect(toast.warning).toHaveBeenCalledWith("sticky", { autoClose: false });
    addToast("hello", { appearance: "nonsense", autoDismiss: true });
    expect(toast.info).toHaveBeenCalledWith("hello", { autoClose: 5000 });
  });

  it("useToasts exposes addToast", () => {
    expect(useToasts().addToast).toBe(addToast);
  });
});
