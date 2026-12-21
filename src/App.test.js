import React from "react";
import { Provider } from "react-redux";
import { render, screen, waitFor } from "@testing-library/react";
import axios from "axios";
import { makeStore } from "./redux/store";
import App from "./App";
import english from "./translations/english.json";

// No real network: axios is replaced; every request resolves from fakeApi().
// webService.js uses a dedicated axios.create() instance, so the mock returns one.
vi.mock("axios", () => {
  const instance = {
    defaults: {},
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    patch: vi.fn()
  };
  // plain function (not vi.fn): mockReset would otherwise wipe its return value
  const axios = { create: () => instance };
  return { __esModule: true, default: axios };
});

const fakeApi = url => {
  const u = String(url);
  if (u.includes("/actuator/health")) return { status: "UP" };
  if (u.startsWith("store/")) {
    return {
      code: "DEFAULT",
      name: "Test store",
      email: "shop@example.com",
      phone: "555-0100",
      currency: "USD",
      supportedLanguages: [{ code: "en" }],
      // Footer reads merchant.address.* unguarded, so it must be present
      address: {
        address: "1 Main St",
        city: "Montreal",
        stateProvince: "QC",
        country: "CA",
        postalCode: "H1H1H1"
      }
    };
  }
  if (u.startsWith("category/")) return { categories: [] };
  if (u.startsWith("content/pages/")) return { items: [] };
  if (u.startsWith("products/group/")) return { products: [] };
  return {};
};

const http = axios.create();

describe("App", () => {
  beforeEach(() => {
    // vitest config uses mockReset: true, so implementations are set here.
    http.get.mockImplementation(url => Promise.resolve({ data: fakeApi(url) }));
    http.post.mockResolvedValue({ data: {} });
    window.history.pushState({}, "", "/");
    vi.spyOn(console, "log").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the home page layout (lazy route resolves) without real HTTP", async () => {
    const store = makeStore();
    const { container } = render(
      <Provider store={store}>
        <App />
      </Provider>
    );

    // Home is React.lazy: wait for the header to show up.
    const header = await screen.findByRole("banner", {}, { timeout: 10000 });
    expect(header).toBeInTheDocument();
    expect(window.location.pathname).toBe("/");
    // footer renders once the merchant has been fetched
    expect((await screen.findAllByText("shop@example.com", { exact: false })).length).toBeGreaterThan(0);
    expect(container.querySelector("footer")).toBeInTheDocument();
    expect(http.get).toHaveBeenCalled();
    // theme colour from window._env_ is applied
    expect(
      document.documentElement.style.getPropertyValue("--theme-color")
    ).toBe("#D1D1D1");
  });

  it("renders the NotFound catch-all for an unknown path", async () => {
    window.history.pushState({}, "", "/does-not-exist");
    const store = makeStore();
    render(
      <Provider store={store}>
        <App />
      </Provider>
    );
    expect(
      (await screen.findAllByText(english["Page Not Found"], {}, { timeout: 10000 })).length
    ).toBeGreaterThan(0);
    expect(window.location.pathname).toBe("/does-not-exist");
  });

  it("restores the cart id from the <merchant>_shopizer_cart cookie on startup", async () => {
    // universal-cookie v8 reads document.cookie in the App effect; the value is
    // not JSON, so it must come back as the plain cart code.
    const cookieName = window._env_.APP_MERCHANT + "_shopizer_cart";
    document.cookie = cookieName + "=abc; path=/";
    try {
      const store = makeStore();
      render(
        <Provider store={store}>
          <App />
        </Provider>
      );
      await waitFor(() => expect(store.getState().cartData.cartID).toBe("abc"), { timeout: 10000 });
    } finally {
      document.cookie = cookieName + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
    }
  });
});
