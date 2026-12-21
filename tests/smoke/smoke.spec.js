// Smoke test with a MOCKED backend (Playwright route interception, fixtures in
// tests/smoke/fixtures/). Works against the dev server or a static prod build.
const { test, expect } = require("@playwright/test");
const { IDS, API_ORIGIN, mockBackend, stubThirdParties, seedState, collectErrors } = require("./helpers");

// Messages caused by the test environment itself, not by app code.
// Keep this list empty unless an entry is justified here.
const ENV_IGNORED = [];

const ROUTES = [
  { name: "home", path: "/", expect: page => page.getByText("Blue Widget").first() },
  { name: "category", path: "/category/" + IDS.categorySlug, expect: page => page.getByText("Showing 1 of 1 result") },
  { name: "product", path: "/product/" + IDS.productSlug, expect: page => page.getByRole("heading", { name: "Blue Widget" }).first() },
  { name: "cart", path: "/cart", expect: page => page.getByText("Your cart items") },
  { name: "login", path: "/login", expect: page => page.locator('input[name="username"]') },
  { name: "checkout", path: "/checkout", expect: page => page.getByText("Billing Details").first() }
];

for (const r of ROUTES) {
  test("route " + r.name + " (" + r.path + ")", async ({ page }, testInfo) => {
    const errors = collectErrors(page);
    const hosts = await stubThirdParties(page);
    const { requests, unknown } = await mockBackend(page);
    await seedState(page);

    const response = await page.goto(r.path, { waitUntil: "load" });
    expect(response.status(), "navigation status for " + r.path).toBe(200);

    // route-specific content, not just the root div
    await expect(r.expect(page)).toBeVisible();
    // sliders must actually render content (react-id-swiper silently rendered nothing on React 19)
    if (r.name === "home") {
      // the home hero is a static banner (not swiper-based): its pitch text and image must render
      await expect(page.locator(".site-blocks-cover h1")).toBeVisible();
      await expect(page.locator(".site-blocks-cover img.img-fluid")).toBeVisible();
    }
    if (r.name === "product") {
      const slides = page.locator(".product-large-image-wrapper .swiper-slide");
      await expect(slides.first().locator("img")).toBeVisible();
      expect(await slides.count(), "one gallery slide per product image").toBe(3);
      const thumbs = page.locator(".product-small-image-wrapper .swiper-slide img");
      expect(await thumbs.count(), "one thumbnail per product image").toBe(3);
      await expect(thumbs.first()).toBeVisible();
    }
    // let late API calls / lazy chunks settle
    await page.waitForLoadState("networkidle").catch(() => {});
    expect(await page.locator("#root").innerHTML()).not.toBe("");

    // the app must use the configured base URL (window._env_)
    const base = await page.evaluate(() => window._env_.APP_BASE_URL + window._env_.APP_API_VERSION);
    expect(base).toBe(API_ORIGIN + "/api/v1/");
    const apiCalls = requests.filter(u => u.split(" ")[1].startsWith(base));
    expect(apiCalls.length, "API requests to " + base + ", intercepted: " + JSON.stringify(requests)).toBeGreaterThan(0);

    console.log("[" + r.name + "] API requests: " + requests.length + ", third-party hosts stubbed: " + JSON.stringify([...hosts]));
    if (unknown.length) console.log("[" + r.name + "] endpoints without fixture (answered {}): " + JSON.stringify([...new Set(unknown)]));
    testInfo.annotations.push({ type: "api-requests", description: requests.join("\n") });

    const real = errors.filter(e => !ENV_IGNORED.some(re => re.test(e)));
    expect(real, "console errors / page errors on " + r.path).toEqual([]);
  });
}
