import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import WebService, { http, rootHttp } from "./webService";
import { setLocalData, removeLocalData } from "./helper";

// No network: the instance's adapter is replaced with a fake that records configs.
let configs;
const respond = (data, status = 200) => async (config) => {
  configs.push(config);
  return { data, status, statusText: "OK", headers: {}, config };
};

describe("webService http instance", () => {
  beforeEach(() => {
    configs = [];
    localStorage.clear();
    http.defaults.adapter = respond({ ok: true });
  });
  afterEach(() => {
    localStorage.clear();
  });

  it("sends requests to the configured base URL", async () => {
    await WebService.get("store/DEFAULT");
    expect(http.defaults.baseURL).toBe("http://localhost:8080/api/v1/");
    expect(configs[0].baseURL).toBe("http://localhost:8080/api/v1/");
    expect(configs[0].url).toBe("store/DEFAULT");
  });

  it("sends Bearer token when a token is stored", async () => {
    setLocalData("token", "abc123");
    await WebService.get("cart/1");
    const auth = configs[0].headers.get("Authorization");
    expect(auth).toBe("Bearer abc123");
  });

  it("sends no Authorization header when there is no token", async () => {
    removeLocalData("token");
    await WebService.get("cart/1");
    expect(configs[0].headers.get("Authorization")).toBeFalsy();
    expect(configs[0].headers.has("Authorization")).toBe(false);
  });

  it("WebService.get returns response.data", async () => {
    http.defaults.adapter = respond({ name: "Test store" });
    await expect(WebService.get("store/DEFAULT")).resolves.toEqual({ name: "Test store" });
  });

  it("does not use an absolute URL as-is and never sends the token to a foreign host (SR-12)", async () => {
    setLocalData("token", "secret-token");
    let caught;
    try {
      await WebService.get("https://evil.example/x");
    } catch (e) {
      caught = e;
    }
    // axios 1.x with allowAbsoluteUrls:false appends the URL to baseURL instead of using it as-is,
    // so the request still goes to the configured API host (and only there).
    expect(caught).toBeUndefined();
    expect(http.defaults.allowAbsoluteUrls).toBe(false);
    const url = http.getUri(configs[0]);
    expect(url.startsWith("http://localhost:8080/api/v1/")).toBe(true);
    expect(new URL(url).host).toBe("localhost:8080");
  });

  it("getRoot calls the backend origin (not the API prefix) without the token", async () => {
    setLocalData("token", "secret-token");
    rootHttp.defaults.adapter = respond({ status: "UP" });
    await expect(WebService.getRoot("/actuator/health/ping")).resolves.toEqual({ status: "UP" });
    expect(rootHttp.getUri(configs[0])).toBe("http://localhost:8080/actuator/health/ping");
    expect(configs[0].headers.has("Authorization")).toBe(false);
  });

  it("rejects with the original error on a network error (no response)", async () => {
    const networkError = new Error("Network Error");
    networkError.code = "ERR_NETWORK";
    http.defaults.adapter = async () => {
      throw networkError;
    };
    let caught;
    try {
      await WebService.get("store/DEFAULT");
    } catch (e) {
      caught = e;
    }
    expect(caught).toBe(networkError);
    expect(caught).not.toBeInstanceOf(TypeError);
  });
});
