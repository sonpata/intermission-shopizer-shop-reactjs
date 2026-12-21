// Vitest setup (see vite.config.js test.setupFiles).
import { vi } from "vitest";
import "@testing-library/jest-dom/vitest";

// Runtime config normally injected by public/env-config.js (window._env_).
// Values mirror .env.
window._env_ = {
  APP_PRODUCTION: "false",
  APP_BASE_URL: "http://localhost:8080",
  APP_API_VERSION: "/api/v1/",
  APP_MERCHANT: "DEFAULT",
  APP_PRODUCT_GRID_LIMIT: "15",
  APP_MAP_API_KEY: "",
  APP_NUVEI_TERMINAL_ID: "",
  APP_NUVEI_SECRET: "",
  APP_PAYMENT_TYPE: "STRIPE",
  APP_STRIPE_KEY: "",
  APP_THEME_COLOR: "#D1D1D1"
};

// jsdom does not implement these browser APIs.
window.scrollTo = vi.fn();

if (!window.matchMedia) {
  window.matchMedia = query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn()
  });
}

if (!window.IntersectionObserver) {
  window.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}
