// Runs only against a REAL Shopizer backend (no mocking). scripts/smoke-test.sh
// sets SMOKE_REAL_BACKEND=1 after it has verified that APP_BASE_URL answers.
const { test, expect } = require("@playwright/test");
const { collectErrors } = require("./helpers");

test.skip(process.env.SMOKE_REAL_BACKEND !== "1", "SMOKE_REAL_BACKEND=1 not set (real backend not reachable or not requested)");

test("home page against the real backend", async ({ page }) => {
  const errors = collectErrors(page);
  const apiResponses = [];
  page.on("response", res => {
    if (res.url().includes("/api/v1/") || res.url().includes("/actuator/")) apiResponses.push(res.status() + " " + res.url());
  });
  const response = await page.goto("/", { waitUntil: "load" });
  expect(response.status()).toBe(200);
  await page.waitForLoadState("networkidle").catch(() => {});
  await expect(page.locator("header")).toBeVisible();
  const base = await page.evaluate(() => window._env_.APP_BASE_URL + window._env_.APP_API_VERSION);
  console.log("real backend API responses:\n" + apiResponses.join("\n"));
  expect(apiResponses.some(r => r.startsWith("2"))).toBe(true);
  // Real data is unknown, so console errors are reported rather than asserted.
  if (errors.length) console.log("console errors against real backend (" + base + "):\n" + errors.join("\n"));
});
