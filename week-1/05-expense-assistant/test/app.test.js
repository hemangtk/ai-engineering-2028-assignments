import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { FakeToolCallingModel } from "langchain";
import { AIMessage } from "@langchain/core/messages";
import { createApp } from "../src/app.js";
import { createExpenseAgent } from "../src/agent.js";
import { createExpenseStore } from "../src/expenseStore.js";
import { startServer, createMemoryLogger } from "./helpers.js";

async function withApp(agent, fn, logger = createMemoryLogger()) {
  const srv = await startServer(createApp({ agent, logger }));
  try { await fn(srv); } finally { await srv.close(); }
}

/** Real createAgent + real tools; a fake model scripts the tool calls. */
function scriptedAgent(toolCalls, store = createExpenseStore()) {
  const logger = createMemoryLogger();
  const model = new FakeToolCallingModel({ toolCalls: [...toolCalls, []] });
  return { agent: createExpenseAgent({ model, store, logger }), logger, store };
}

describe("validation", () => {
  test("400 for bad prompt or non-boolean confirmAddExpense; agent not invoked", async () => {
    let invoked = 0;
    await withApp({ invoke: async () => { invoked++; } }, async (srv) => {
      for (const body of [{}, { prompt: "" }, { prompt: "   " }, { prompt: 1 }, { prompt: "add 5", confirmAddExpense: "yes" }]) {
        assert.equal((await srv.post("/expenses/chat", body)).status, 400);
      }
    });
    assert.equal(invoked, 0);
  });
});

describe("multi-tool agent", () => {
  test("combined question executes breakdown + budget tools with JS-computed numbers", async () => {
    const { agent, logger } = scriptedAgent([[
      { name: "get_expense_breakdown", args: {}, id: "1" },
      { name: "get_budget_status", args: { proposedAmount: 8000 }, id: "2" },
    ]]);
    const run = await agent.invoke({ messages: [{ role: "user", content: "Where am I spending most and can I spend another 8000?" }] }, { context: { authorization: { confirmAddExpense: false, used: false } } });
    const results = run.messages.filter((m) => m.type === "tool").map((m) => JSON.parse(m.content));
    assert.deepEqual(results[0].highestCategories, ["shopping"]);
    assert.equal(results[1].remaining, 6500);
    assert.equal(results[1].proposedPurchase.exceedsBy, 1500);
    assert.ok(logger.lines.some((l) => l.includes("[tool] -> get_expense_breakdown args={}")));
    assert.ok(logger.lines.some((l) => l.includes('[tool] -> get_budget_status args={"proposedAmount":8000}')));
  });

  test("HTTP: add_expense is blocked without confirmAddExpense", async () => {
    const { agent, store } = scriptedAgent([[{ name: "add_expense", args: { category: "food", amount: 500 }, id: "1" }]]);
    await withApp(agent, async (srv) => {
      const res = await srv.post("/expenses/chat", { prompt: "Add a food expense of 500" });
      assert.equal(res.status, 200);
      assert.deepEqual(Object.keys(res.body), ["response"]);
    });
    assert.equal(store.list().length, 10);
  });

  test("HTTP: add_expense writes when confirmAddExpense is true (context reaches the tool)", async () => {
    const { agent, store } = scriptedAgent([[{ name: "add_expense", args: { category: "food", amount: 500 }, id: "1" }]]);
    await withApp(agent, async (srv) => {
      const res = await srv.post("/expenses/chat", { prompt: "Add a food expense of 500", confirmAddExpense: true });
      assert.equal(res.status, 200);
    });
    assert.equal(store.list().length, 11);
    assert.deepEqual(store.list().at(-1), { id: 11, category: "food", amount: 500 });
  });

  test("HTTP: model trying two writes in one authorized request only writes once", async () => {
    const { agent, store } = scriptedAgent([[
      { name: "add_expense", args: { category: "food", amount: 500 }, id: "1" },
      { name: "add_expense", args: { category: "food", amount: 900 }, id: "2" },
    ]]);
    await withApp(agent, async (srv) => {
      assert.equal((await srv.post("/expenses/chat", { prompt: "Add 500 food", confirmAddExpense: true })).status, 200);
    });
    assert.equal(store.list().length, 11);
  });
});

describe("upstream errors", () => {
  test("502 on agent failure or empty final answer", async () => {
    await withApp({ invoke: async () => { throw new Error("boom"); } }, async (srv) => {
      assert.equal((await srv.post("/expenses/chat", { prompt: "How much have I spent?" })).status, 502);
    });
    await withApp({ invoke: async () => ({ messages: [new AIMessage("")] }) }, async (srv) => {
      assert.equal((await srv.post("/expenses/chat", { prompt: "How much have I spent?" })).status, 502);
    });
  });

  test("200 returns only final text (array parts)", async () => {
    const msg = new AIMessage({ content: [{ type: "text", text: "You have spent INR 13,500." }] });
    await withApp({ invoke: async () => ({ messages: [msg] }) }, async (srv) => {
      assert.deepEqual((await srv.post("/expenses/chat", { prompt: "How much have I spent?" })).body, { response: "You have spent INR 13,500." });
    });
  });
});
