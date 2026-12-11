import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { createSupportService } from "../src/supportService.js";
import { startServer, createMemoryLogger } from "./helpers.js";

/** Fake Gemini client that records calls; `impl` decides the result. */
function fakeClient(impl) {
  const calls = [];
  return {
    calls,
    models: {
      async generateContent(request) {
        calls.push(request);
        return impl(request);
      },
    },
  };
}

function setup(impl) {
  const client = fakeClient(impl);
  const supportService = createSupportService({ client, model: "test-model" });
  const app = createApp({ supportService, logger: createMemoryLogger() });
  return { client, app };
}

const valid = { customerName: "Rahul", complaint: "I received a damaged product yesterday.", tone: "professional" };

describe("POST /support/reply", () => {
  let ok, srv;
  before(async () => {
    ok = setup(() => ({ text: "  Dear Rahul, damaged products are eligible for replacement after verification.  " }));
    srv = await startServer(ok.app);
  });
  after(() => srv.close());

  test("200 with only the generated text in `response`", async () => {
    const res = await srv.post("/support/reply", valid);
    assert.equal(res.status, 200);
    assert.deepEqual(Object.keys(res.body), ["response"]);
    assert.equal(res.body.response, "Dear Rahul, damaged products are eligible for replacement after verification.");
    const call = ok.client.calls.at(-1);
    assert.equal(call.model, "test-model");
    assert.match(call.config.systemInstruction, /seven days of delivery/);
    assert.match(call.contents, /<customer_complaint>/);
  });

  for (const [label, body] of [
    ["empty complaint", { ...valid, complaint: "" }],
    ["whitespace complaint", { ...valid, complaint: "   " }],
    ["missing customerName", { complaint: valid.complaint, tone: "friendly" }],
    ["unsupported tone", { ...valid, tone: "rude" }],
    ["non-string tone", { ...valid, tone: 1 }],
    ["empty body", {}],
  ]) {
    test(`400 for ${label} and the model is never called`, async () => {
      const before = ok.client.calls.length;
      const res = await srv.post("/support/reply", body);
      assert.equal(res.status, 400);
      assert.ok(Array.isArray(res.body.details));
      assert.equal(ok.client.calls.length, before);
    });
  }

  test("400 for malformed JSON", async () => {
    const res = await srv.post("/support/reply", "{not json", { raw: true });
    assert.equal(res.status, 400);
  });
});

describe("upstream failures", () => {
  test("502 when Gemini throws", async () => {
    const { app } = setup(() => {
      throw new Error("network down");
    });
    const srv = await startServer(app);
    const res = await srv.post("/support/reply", valid);
    await srv.close();
    assert.equal(res.status, 502);
    assert.equal(res.body.error, "AI service failed");
  });

  test("502 when Gemini returns empty text", async () => {
    for (const result of [{ text: "" }, { text: "   " }, {}, null]) {
      const { app } = setup(() => result);
      const srv = await startServer(app);
      const res = await srv.post("/support/reply", valid);
      await srv.close();
      assert.equal(res.status, 502);
    }
  });
});
