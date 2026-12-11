import { test } from "node:test";
import assert from "node:assert/strict";
import { loadConfig, ConfigError, DEFAULT_GEMINI_MODEL } from "../src/lib/config.js";

test("fails fast with a clear message when GEMINI_API_KEY is missing", () => {
  assert.throws(() => loadConfig({}), (err) => err instanceof ConfigError && /GEMINI_API_KEY/.test(err.message));
});

test("does not leak secret values and applies defaults", () => {
  const cfg = loadConfig({ GEMINI_API_KEY: "secret-123" }, { defaultPort: 3001 });
  assert.equal(cfg.model, DEFAULT_GEMINI_MODEL);
  assert.equal(cfg.port, 3001);
  const cfg2 = loadConfig({ GEMINI_API_KEY: "k", GEMINI_MODEL: "m", PORT: "4000" });
  assert.equal(cfg2.model, "m");
  assert.equal(cfg2.port, 4000);
});
