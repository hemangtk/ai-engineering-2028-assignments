import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { FakeToolCallingModel } from "langchain";
import { AIMessage, ToolMessage } from "@langchain/core/messages";
import { createApp } from "../src/app.js";
import { createHelpdeskAgent } from "../src/agent.js";
import { startServer, createMemoryLogger } from "./helpers.js";

async function withApp(agent, fn, logger = createMemoryLogger()) {
  const srv = await startServer(createApp({ agent, logger }));
  try { await fn(srv); } finally { await srv.close(); }
}

describe("validation", () => {
  test("400 for blank, missing, non-string prompt and malformed JSON; agent untouched", async () => {
    let invoked = 0;
    await withApp({ invoke: async () => { invoked++; } }, async (srv) => {
      for (const body of [{ prompt: "" }, { prompt: "  " }, {}, { prompt: 5 }, { prompt: ["x"] }]) {
        assert.equal((await srv.post("/helpdesk/chat", body)).status, 400);
      }
      assert.equal((await srv.post("/helpdesk/chat", "{bad", { raw: true })).status, 400);
    });
    assert.equal(invoked, 0);
  });
});

describe("agent with the real custom tool (fake model drives tool calls)", () => {
  test("multi-topic question executes the tool twice, logs both, returns final text only", async () => {
    const model = new FakeToolCallingModel({
      toolCalls: [[
        { name: "get_university_information", args: { topic: "examination" }, id: "a" },
        { name: "get_university_information", args: { topic: "fees" }, id: "b" },
      ], []],
    });
    const logger = createMemoryLogger();
    const agent = createHelpdeskAgent({ model, logger });

    // Inspect the raw run to prove the tool really executed.
    const run = await agent.invoke({ messages: [{ role: "user", content: "When are exams and fees due?" }] });
    const toolResults = run.messages.filter((m) => m.type === "tool").map((m) => JSON.parse(m.content));
    assert.deepEqual(toolResults.map((r) => r.information), [
      "End-term examinations begin on December 15.",
      "The semester fee payment deadline is December 5.",
    ]);
    assert.ok(logger.lines.some((l) => l.includes('[tool] -> get_university_information args={"topic":"examination"}')));
    assert.ok(logger.lines.some((l) => l.includes('[tool] -> get_university_information args={"topic":"fees"}')));

    const model2 = new FakeToolCallingModel({ toolCalls: [[{ name: "get_university_information", args: { topic: "library" }, id: "c" }], []] });
    await withApp(createHelpdeskAgent({ model: model2, logger }), async (srv) => {
      const res = await srv.post("/helpdesk/chat", { prompt: "Can I enter the library at 9 PM?" });
      assert.equal(res.status, 200);
      assert.deepEqual(Object.keys(res.body), ["response"]);
      assert.equal(typeof res.body.response, "string");
    });
  });

  test("invalid tool args from the model are reported back as a tool error, not a crash", async () => {
    const model = new FakeToolCallingModel({ toolCalls: [[{ name: "get_university_information", args: { topic: 7 }, id: "x" }], []] });
    const logger = createMemoryLogger();
    const run = await createHelpdeskAgent({ model, logger }).invoke({ messages: [{ role: "user", content: "hi" }] });
    const toolMsg = run.messages.find((m) => m.type === "tool");
    assert.equal(toolMsg.status, "error");
    assert.ok(logger.lines.some((l) => l.includes("[tool] x  get_university_information failed")));
  });
});

describe("upstream errors", () => {
  test("502 on agent failure", async () => {
    await withApp({ invoke: async () => { throw new Error("quota exceeded"); } }, async (srv) => {
      const res = await srv.post("/helpdesk/chat", { prompt: "When must I pay fees?" });
      assert.equal(res.status, 502);
      assert.equal(res.body.error, "AI service failed");
    });
  });

  test("502 when the final message is empty or is a tool message", async () => {
    const cases = [
      [new AIMessage("   ")],
      [new ToolMessage({ content: "{}", tool_call_id: "1", name: "get_university_information" })],
      [new AIMessage({ content: [{ type: "reasoning", reasoning: "hidden" }] })],
    ];
    for (const messages of cases) {
      await withApp({ invoke: async () => ({ messages }) }, async (srv) => {
        assert.equal((await srv.post("/helpdesk/chat", { prompt: "q" })).status, 502);
      });
    }
  });

  test("200 extracts text from array content parts", async () => {
    const msg = new AIMessage({ content: [{ type: "text", text: "Yes, the library is open until 10 PM." }] });
    await withApp({ invoke: async () => ({ messages: [msg] }) }, async (srv) => {
      const res = await srv.post("/helpdesk/chat", { prompt: "Can I enter the library at 9 PM?" });
      assert.deepEqual(res.body, { response: "Yes, the library is open until 10 PM." });
    });
  });
});
