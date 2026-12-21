// Shared helpers for the smoke tests: fixture loading, API mocking, third-party
// stubbing and console-error collection.
const fs = require("fs");
const path = require("path");

const FIXTURES = path.join(__dirname, "fixtures");
const fixture = name =>
  JSON.parse(fs.readFileSync(path.join(FIXTURES, name + ".json"), "utf8"));

// Backend origin the app is configured to call (APP_BASE_URL in .env / env-config.js).
const API_ORIGIN = process.env.SMOKE_API_ORIGIN || "http://localhost:8080";
const API_PREFIX = "/api/v1/";

// Ids / slugs used by the fixtures. The app routes by friendlyUrl slug and keeps
// the numeric id in redux state (productData.productid / categoryid).
const IDS = { category: 1, categorySlug: "widgets", product: 1, productSlug: "blue-widget", cart: "cart-abc123" };

// [method, regex on path after /api/v1/ (query string excluded), fixture name]
const ROUTES = [
  ["GET", /^store\/DEFAULT\/?$/, "store"],
  ["GET", /^category\/?$/, "categories"],
  ["GET", /^category\/\d+\/?$/, "category"],
  ["GET", /^category\/\d+\/manufacturers\/?$/, "category-manufacturers"],
  ["GET", /^category\/\d+\/variants\/?$/, "category-variants"],
  ["GET", /^products\/?$/, "products"],
  ["GET", /^products\/group\/FEATURED_ITEM\/?$/, "products-featured"],
  ["GET", /^products\/\d+\/?$/, "product"],
  ["GET", /^products\/\d+\/reviews\/?$/, "product-reviews"],
  ["GET", /^content\/pages\/?$/, "content-pages"],
  ["GET", /^content\/boxes\/headerMessage\/?$/, "content-header-message"],
  ["GET", /^content\/boxes\/agreement\/?$/, "content-agreement"],
  ["GET", /^cart\/[^/]+\/?$/, "cart"],
  ["GET", /^cart\/[^/]+\/total\/?$/, "cart-total"],
  ["GET", /^country\/?$/, "countries"],
  ["GET", /^shipping\/country\/?$/, "countries"],
  ["GET", /^zones\/?$/, "zones"],
  ["GET", /^config\/?$/, "config"],
  ["POST", /^product\/\d+\/price\/?$/, "product-price"],
  ["POST", /^cart\/[^/]+\/shipping\/?$/, "cart-shipping"]
];

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "*",
  "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS"
};

/**
 * Intercept every request to the API origin and answer from fixtures.
 * Returns {requests, unknown}: all intercepted URLs, and the ones with no fixture.
 */
async function mockBackend(page) {
  const requests = [];
  const unknown = [];
  await page.route(API_ORIGIN + "/**", async route => {
    const req = route.request();
    const url = new URL(req.url());
    requests.push(req.method() + " " + req.url());
    if (req.method() === "OPTIONS") {
      return route.fulfill({ status: 204, headers: CORS });
    }
    if (url.pathname === "/actuator/health/ping") {
      return route.fulfill({ status: 200, contentType: "application/json", headers: CORS, body: JSON.stringify(fixture("health")) });
    }
    if (url.pathname.startsWith(API_PREFIX)) {
      const rel = url.pathname.slice(API_PREFIX.length);
      const hit = ROUTES.find(([m, re]) => m === req.method() && re.test(rel));
      if (hit) {
        return route.fulfill({ status: 200, contentType: "application/json", headers: CORS, body: JSON.stringify(fixture(hit[2])) });
      }
    }
    // No fixture: generic empty-but-valid answer, and remember it.
    unknown.push(req.method() + " " + url.pathname + url.search);
    return route.fulfill({ status: 200, contentType: "application/json", headers: CORS, body: "{}" });
  });
  return { requests, unknown };
}

// 1x1 transparent PNG
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64"
);

const STRIPE_STUB = `
window.Stripe = function () {
  var el = { mount() {}, unmount() {}, destroy() {}, on() {}, update() {}, focus() {}, blur() {}, clear() {} };
  return {
    elements: function () { return { create: function () { return el; }, getElement: function () { return el; } }; },
    createToken: function () { return Promise.resolve({}); },
    createPaymentMethod: function () { return Promise.resolve({}); },
    confirmCardPayment: function () { return Promise.resolve({}); },
    registerAppInfo: function () {}
  };
};
window.Stripe.version = 3;
`;
const GOOGLE_STUB = `
window.google = { maps: {
  places: { Autocomplete: function () { this.addListener = function () {}; this.getPlace = function () { return {}; }; } },
  Geocoder: function () { this.geocode = function () {}; },
  GeocoderStatus: { OK: "OK" }
} };
`;

/**
 * Third-party hosts (fonts, maps, Stripe, analytics...) are never contacted.
 * They get an empty, type-appropriate 200 so that nothing shows up as a failed
 * network request in the console. Must be registered BEFORE mockBackend (later
 * routes win in Playwright).
 */
async function stubThirdParties(page) {
  const hosts = new Set();
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (["localhost", "127.0.0.1"].includes(url.hostname) || url.protocol === "data:" || url.protocol === "blob:") {
      return route.fallback();
    }
    hosts.add(url.host);
    const type = route.request().resourceType();
    const headers = { "access-control-allow-origin": "*" };
    // Vendor SDKs the checkout page loads: serve tiny inert stand-ins (an empty
    // script would make the app's own code throw "Stripe.js not available" /
    // "google is not defined", which would be an artefact of the stub).
    if (type === "script" && url.host === "js.stripe.com") {
      return route.fulfill({ status: 200, contentType: "application/javascript", headers, body: STRIPE_STUB });
    }
    if (type === "script" && url.host === "maps.googleapis.com") {
      return route.fulfill({ status: 200, contentType: "application/javascript", headers, body: GOOGLE_STUB });
    }
    if (type === "script") return route.fulfill({ status: 200, contentType: "application/javascript", headers, body: "" });
    if (type === "stylesheet") return route.fulfill({ status: 200, contentType: "text/css", headers, body: "" });
    if (type === "image") return route.fulfill({ status: 200, contentType: "image/png", headers, body: PNG });
    return route.fulfill({ status: 200, contentType: "text/plain", headers, body: "" });
  });
  return hosts;
}

/** Seed the redux-localstorage-simple state the app would have after a normal visit. */
async function seedState(page) {
  const translations = name =>
    JSON.parse(fs.readFileSync(path.join(__dirname, "../../src/translations", name + ".json"), "utf8"));
  const seed = { ...IDS, origin: API_ORIGIN, languages: { en: translations("english"), fr: translations("french") } };
  await page.addInitScript(ids => {
    // IconGroup logs the user out (and empties the cart) when 'thekey' differs from APP_BASE_URL.
    window.localStorage.setItem("thekey", ids.origin);
    window.localStorage.setItem(
      "redux_localstorage_simple",
      JSON.stringify({
        // A returning visitor's persisted state includes the loaded translations;
        // getCart() reads multilanguage.currentLanguageCode straight from localStorage.
        multilanguage: { currentLanguageCode: "en", languages: ids.languages },
        productData: { products: [], productid: ids.product, categoryid: ids.category },
        merchantData: { merchant: "", defaultStore: "DEFAULT" },
        cartData: { cartItems: {}, cartID: ids.cart, cartCount: 1, orderID: "" }
      })
    );
  }, seed);
}

/** Collect console errors and uncaught page errors. */
function collectErrors(page) {
  const errors = [];
  page.on("console", msg => {
    if (msg.type() === "error") errors.push("console.error: " + msg.text() + " @ " + (msg.location().url || ""));
  });
  page.on("pageerror", err => errors.push("pageerror: " + (err && err.message ? err.message : String(err))));
  return errors;
}

module.exports = { fixture, API_ORIGIN, API_PREFIX, IDS, mockBackend, stubThirdParties, seedState, collectErrors };
