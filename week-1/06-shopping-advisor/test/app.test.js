import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";
import { tool, FakeToolCallingModel } from "langchain";
import { AIMessage, ToolMessage } from "@langchain/core/messages";
import { createApp } from "../src/app.js";
import { createShoppingAgent } from "../src/agent.js";
import { startServer, createMemoryLogger } from "./helpers.js";

function fakeSearch(results) {
  const calls = [];
  const t = tool(async (input) => { calls.push(input); return JSON.stringify({ results }); }, {
    name: "tavily_search", description: "fake web search", schema: z.object({ query: z.string() }),
  });
  return { tool: t, calls };
}

async function withApp(agent, fn, logger = createMemoryLogger()) {
  const srv = await startServer(createApp({ agent, logger }));
  try { await fn(srv); } finally { await srv.close(); }
}

describe("validation", () => {
  test("400 before invoking the agent", async () => {
    let invoked = 0;
    await withApp({ invoke: async () => { invoked++; } }, async (srv) => {
      for (const body of [{}, { prompt: "" }, { prompt: " " }, { prompt: 42 }]) {
        assert.equal((await srv.post("/shopping/chat", body)).status, 400);
      }
    });
    assert.equal(invoked, 0);
  });
});

describe("multi-tool agent (real createAgent, scripted fake model)", () => {
  test("internal recommendation query runs filter_products and never calls web search", async () => {
    const search = fakeSearch([]);
    const logger = createMemoryLogger();
    const model = new FakeToolCallingModel({ toolCalls: [[{ name: "filter_products", args: { category: "laptop", maxPrice: 60000, minRamGB: 16 }, id: "1" }], []] });
    const agent = createShoppingAgent({ model, searchTool: search.tool, logger });
    const run = await agent.invoke({ messages: [{ role: "user", content: "Recommend an available 16GB laptop within 60000" }] });
    const result = JSON.parse(run.messages.find((m) => m.type === "tool").content);
    assert.deepEqual(result.products.filter((p) => p.purchasable).map((p) => p.name), ["ASUS Vivobook"]);
    assert.equal(search.calls.length, 0);
    assert.ok(logger.lines.some((l) => l.includes('[tool] -> filter_products args={"category":"laptop","maxPrice":60000,"minRamGB":16}')));
  });

  test("comparison query runs internal lookup AND web search; retrieved links pass through", async () => {
    const search = fakeSearch([{ url: "https://shop.example.com/asus-vivobook", title: "ASUS Vivobook 15", content: "INR 52,990" }]);
    const logger = createMemoryLogger();
    const model = new FakeToolCallingModel({ toolCalls: [[
      { name: "search_product", args: { productName: "ASUS Vivobook" }, id: "1" },
      { name: "tavily_search", args: { query: "ASUS Vivobook 16GB price India" }, id: "2" },
    ], []] });
    const agent = createShoppingAgent({ model, searchTool: search.tool, logger });
    await withApp(agent, async (srv) => {
      const res = await srv.post("/shopping/chat", { prompt: "Compare ASUS Vivobook with online prices" });
      assert.equal(res.status, 200);
      assert.doesNotMatch(res.body.response, /could not be verified/);
    }, logger);
    assert.equal(search.calls.length, 1);
    assert.ok(logger.lines.some((l) => l.includes("[tool] -> search_product")));
    assert.ok(logger.lines.some((l) => l.includes("[tool] -> tavily_search")));
  });

  test("bundle query uses filter for both categories then the combined price tool", async () => {
    const logger = createMemoryLogger();
    const model = new FakeToolCallingModel({ toolCalls: [
      [
        { name: "filter_products", args: { category: "laptop", maxPrice: 60000 }, id: "1" },
        { name: "filter_products", args: { category: "accessories" }, id: "2" },
      ],
      [{ name: "calculate_combined_price", args: { items: [{ productName: "Lenovo IdeaPad" }, { productName: "Mechanical Keyboard" }, { productName: "Logitech Mouse" }], budget: 60000 }, id: "3" }],
    ] });
    const run = await createShoppingAgent({ model, searchTool: fakeSearch([]).tool, logger }).invoke({ messages: [{ role: "user", content: "Laptop and accessories within 60000" }] });
    const bundle = JSON.parse(run.messages.filter((m) => m.type === "tool").at(-1).content);
    assert.equal(bundle.total, 50000);
    assert.equal(bundle.withinBudget, true);
    assert.equal(logger.lines.filter((l) => l.startsWith("[tool] ->")).length, 3);
  });
});

describe("response post-processing and errors", () => {
  test("fabricated links (not from search) are flagged", async () => {
    const messages = [
      new ToolMessage({ content: JSON.stringify({ results: [{ url: "https://real.example.com/a" }] }), tool_call_id: "1", name: "tavily_search" }),
      new AIMessage("Online: https://real.example.com/a and https://fake.example.com/b"),
    ];
    await withApp({ invoke: async () => ({ messages }) }, async (srv) => {
      const res = await srv.post("/shopping/chat", { prompt: "compare" });
      assert.match(res.body.response, /could not be verified: https:\/\/fake\.example\.com\/b$/);
    });
  });

  test("direct answer without tools is returned as-is (e.g. 'What is an operating system?')", async () => {
    const msg = new AIMessage({ content: [{ type: "text", text: "An operating system manages hardware and software." }] });
    await withApp({ invoke: async () => ({ messages: [msg] }) }, async (srv) => {
      assert.deepEqual((await srv.post("/shopping/chat", { prompt: "What is an operating system?" })).body, { response: "An operating system manages hardware and software." });
    });
  });

  test("502 on agent failure and on empty final message", async () => {
    await withApp({ invoke: async () => { throw new Error("upstream"); } }, async (srv) => {
      assert.equal((await srv.post("/shopping/chat", { prompt: "Price of MacBook Air?" })).status, 502);
    });
    await withApp({ invoke: async () => ({ messages: [new AIMessage("")] }) }, async (srv) => {
      assert.equal((await srv.post("/shopping/chat", { prompt: "Price of MacBook Air?" })).status, 502);
    });
  });
});
