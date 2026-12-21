// Security headers served by nginx (conf/snippets/security-headers.conf).
// Only meaningful behind nginx (container image); scripts/smoke-test.sh runs it when
// SMOKE_EXPECT_HEADERS=1 is set. The static server used by --prod does not set them.
const { test, expect } = require("@playwright/test");

for (const p of ["/", "/env-config.js", "/does-not-exist"]) {
  test("security headers on " + p, async ({ request }) => {
    const res = await request.get(p);
    const h = res.headers();
    expect(h["content-security-policy"], "CSP on " + p).toContain("object-src 'none'");
    expect(h["content-security-policy"]).toContain("base-uri 'self'");
    expect(h["content-security-policy"]).toContain("frame-ancestors 'self'");
    expect(h["strict-transport-security"]).toContain("max-age=31536000");
    expect(h["permissions-policy"]).toContain("camera=()");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["x-frame-options"]).toBe("SAMEORIGIN");
  });
}
