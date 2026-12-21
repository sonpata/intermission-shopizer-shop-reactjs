import React from "react";
import { Provider } from "react-redux";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { render, waitFor } from "@testing-library/react";
import WebService from "../../util/webService";
import ResetPassword from "./ResetPassword";
import { makeStore } from "../../redux/store";

vi.mock("../../util/webService", () => ({ __esModule: true, default: { get: vi.fn(), post: vi.fn() } }));
// the page chrome is irrelevant here
vi.mock("../../layouts/Layout", () => ({ __esModule: true, default: ({ children }) => <div>{children}</div> }));
vi.mock("../../wrappers/breadcrumb/Breadcrumb", () => ({ __esModule: true, default: () => null }));

describe("ResetPassword API path", () => {
  it("keeps an encoded ../ route param encoded (no path traversal to other endpoints)", async () => {
    WebService.get.mockResolvedValue({});
    render(
      <Provider store={makeStore()}>
        <MemoryRouter initialEntries={["/customer/DEFAULT/reset/..%2F..%2Fauth%2Fcustomer"]}>
          <Routes>
            <Route path="/customer/:code/reset/:id" element={<ResetPassword />} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );
    await waitFor(() => expect(WebService.get).toHaveBeenCalled());
    const action = WebService.get.mock.calls[0][0];
    expect(action).toBe("customer/DEFAULT/reset/..%2F..%2Fauth%2Fcustomer");
    expect(action).not.toContain("../");
  });

  it("leaves a normal reset token unchanged", async () => {
    WebService.get.mockResolvedValue({});
    render(
      <Provider store={makeStore()}>
        <MemoryRouter initialEntries={["/customer/DEFAULT/reset/abc-123_XYZ"]}>
          <Routes>
            <Route path="/customer/:code/reset/:id" element={<ResetPassword />} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );
    await waitFor(() => expect(WebService.get).toHaveBeenCalledWith("customer/DEFAULT/reset/abc-123_XYZ"));
  });
});
