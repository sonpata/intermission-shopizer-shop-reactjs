import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = process.cwd();
const parseDefaults = text =>
  Object.fromEntries(
    text
      .split(/\r?\n/)
      .filter(l => l && !l.startsWith("#") && l.includes("="))
      .map(l => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)])
  );
const evalEnvConfig = text => {
  const w = {};
  new Function("window", text)(w);
  return w._env_;
};

describe("runtime config files", () => {
  it("public/env-config.js and env-config.js match env.defaults (keys and values)", () => {
    const defaults = parseDefaults(fs.readFileSync(path.join(root, "env.defaults"), "utf8"));
    for (const f of ["public/env-config.js", "env-config.js"]) {
      expect(evalEnvConfig(fs.readFileSync(path.join(root, f), "utf8")), f).toEqual(defaults);
    }
  });

  it("no config file defines a SECRET key", () => {
    for (const f of ["env.defaults", ".env", "public/env-config.js", "env-config.js", "src/setupTests.js"]) {
      expect(fs.readFileSync(path.join(root, f), "utf8"), f).not.toMatch(/SECRET/);
    }
  });
});

describe("env.sh", () => {
  const run = (defaults, env = {}) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "envsh-"));
    try {
      fs.writeFileSync(path.join(dir, "defaults"), defaults);
      execFileSync("sh", [path.join(root, "env.sh"), path.join(dir, "defaults"), path.join(dir, "out.js")], {
        env: { PATH: process.env.PATH, ...env },
        stdio: "pipe"
      });
      return evalEnvConfig(fs.readFileSync(path.join(dir, "out.js"), "utf8"));
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  };

  it("overrides defaults from the environment", () => {
    expect(run("APP_BASE_URL=http://a\nAPP_MERCHANT=X\n", { APP_BASE_URL: "http://b" })).toEqual({
      APP_BASE_URL: "http://b",
      APP_MERCHANT: "X"
    });
  });

  it("never publishes *SECRET* keys, even when set in the environment", () => {
    const out = run("APP_BASE_URL=http://a\nAPP_FOO_SECRET=\n", { APP_FOO_SECRET: "hunter2" });
    expect(out.APP_FOO_SECRET).toBe("");
    expect(JSON.stringify(out)).not.toContain("hunter2");
  });

  it("never publishes a Stripe secret or restricted key", () => {
    expect(run("APP_STRIPE_KEY=\n", { APP_STRIPE_KEY: "sk_live_abc" }).APP_STRIPE_KEY).toBe("");
    expect(run("APP_STRIPE_KEY=\n", { APP_STRIPE_KEY: "rk_live_abc" }).APP_STRIPE_KEY).toBe("");
    expect(run("APP_STRIPE_KEY=\n", { APP_STRIPE_KEY: "pk_test_abc" }).APP_STRIPE_KEY).toBe("pk_test_abc");
  });
});
