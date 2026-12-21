import React from "react";
import { createStore, applyMiddleware } from "redux";
import thunk from "redux-thunk";
import { Provider } from "react-redux";
import { render, screen } from "@testing-library/react";
import axios from "axios";
import rootReducer from "./redux/reducers/rootReducer";
import App from "./App";

// No real network: axios is replaced; every request resolves from fakeApi().
jest.mock("axios", () => {
  const instance = {
    defaults: {},
    interceptors: { request: { use: jest.fn() }, response: { use: jest.fn() } },
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
    patch: jest.fn()
  };
  return { __esModule: true, default: instance, ...instance };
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

describe("App", () => {
  beforeEach(() => {
    // CRA's jest config uses resetMocks: true, so implementations are set here.
    axios.get.mockImplementation(url => Promise.resolve({ data: fakeApi(url) }));
    axios.post.mockResolvedValue({ data: {} });
    window.history.pushState({}, "", "/");
    jest.spyOn(console, "log").mockImplementation(() => {});
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("renders the home page layout (lazy route resolves) without real HTTP", async () => {
    const store = createStore(rootReducer, applyMiddleware(thunk));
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
    expect(axios.get).toHaveBeenCalled();
    // theme colour from window._env_ is applied
    expect(
      document.documentElement.style.getPropertyValue("--theme-color")
    ).toBe("#D1D1D1");
  });
});
