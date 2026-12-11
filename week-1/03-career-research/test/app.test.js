import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";
import { tool, FakeToolCallingModel } from "langchain";
import { AIMessage } from "@langchain/core/messages";
import { createApp } from "../src/app.js";
import { createCareerAgent } from "../src/agent.js";
import { NO_EVIDENCE_NOTE } from "../src/evidence.js";
import { startServer, createMemoryLogger } from "./helpers.js";

const valid = { targetRole: "Backend Developer", currentSkills: ["JavaScript", "Node.js", "Express", "MongoDB"], experienceLevel: "Fresher", location: "India" };

function fakeSearchTool(impl) {
  const calls = [];
  const t = tool(
    async (input) => {
      calls.push(input);
      return impl(input);
    },
    { name: "tavily_search", description: "fake web search", schema: z.object({ query: z.string() }) }
  );
  return { tool: t, calls };
}

async function withApp(agent, fn, logger = createMemoryLogger()) {
  const srv = await startServer(createApp({ agent, logger }));
  try {
    await fn(srv, logger);
  } finally {
    await srv.close();
  }
}

describe("POST /career/analyze - validation (no model call)", () => {
  test("400 for missing target role, bad skills, bad weeksAvailable", async () => {
    let invoked = 0;
    const agent = { invoke: async () => { invoked++; } };
    await withApp(agent, async (srv) => {
      const { targetRole, ...noRole } = valid;
      for (const body of [noRole, { ...valid, currentSkills: "x" }, { ...valid, currentSkills: [1] }, { ...valid, weeksAvailable: 0 }, {}]) {
        assert.equal((await srv.post("/career/analyze", body)).status, 400);
      }
    });
    assert.equal(invoked, 0);
  });
});

describe("POST /career/analyze - real createAgent with a fake model", () => {
  test("search tool executes, is logged, and only final text is returned", async () => {
    const search = fakeSearchTool(() => JSON.stringify({ results: [{ url: "https://jobs.example.com/backend", content: "Node.js, SQL, Docker" }] }));
    const model = new FakeToolCallingModel({
      toolCalls: [[{ name: "tavily_search", args: { query: "backend developer fresher India skills" }, id: "c1" }], []],
    });
    const logger = createMemoryLogger();
    const agent = createCareerAgent({ model, searchTool: search.tool, logger });
    await withApp(agent, async (srv) => {
      const res = await srv.post("/career/analyze", valid);
      assert.equal(res.status, 200);
      assert.equal(typeof res.body.response, "string");
      assert.deepEqual(Object.keys(res.body), ["response"]);
      assert.ok(!res.body.response.includes(NO_EVIDENCE_NOTE));
    }, logger);
    assert.deepEqual(search.calls, [{ query: "backend developer fresher India skills" }]);
    assert.ok(logger.lines.some((l) => l.includes('[tool] -> tavily_search args={"query":"backend developer fresher India skills"}')));
  });

  test("search failure is disclosed in the response", async () => {
    const search = fakeSearchTool(() => JSON.stringify({ error: "Tavily API error: 401 Unauthorized" }));
    const model = new FakeToolCallingModel({ toolCalls: [[{ name: "tavily_search", args: { query: "q" }, id: "c1" }], []] });
    const agent = createCareerAgent({ model, searchTool: search.tool, logger: createMemoryLogger() });
    await withApp(agent, async (srv) => {
      const res = await srv.post("/career/analyze", { ...valid, currentSkills: [] });
      assert.equal(res.status, 200);
      assert.ok(res.body.response.includes(NO_EVIDENCE_NOTE));
    });
  });

  test("a thrown search error is caught by the logging middleware and disclosed", async () => {
    const search = fakeSearchTool(() => { throw new Error("network unreachable"); });
    const model = new FakeToolCallingModel({ toolCalls: [[{ name: "tavily_search", args: { query: "q" }, id: "c1" }], []] });
    const logger = createMemoryLogger();
    const agent = createCareerAgent({ model, searchTool: search.tool, logger });
    await withApp(agent, async (srv) => {
      const res = await srv.post("/career/analyze", valid);
      assert.equal(res.status, 200);
      assert.ok(res.body.response.includes(NO_EVIDENCE_NOTE));
    }, logger);
    assert.ok(logger.lines.some((l) => l.includes("[tool] x  tavily_search failed")));
  });
});

describe("POST /career/analyze - upstream errors", () => {
  test("502 when the agent throws", async () => {
    await withApp({ invoke: async () => { throw new Error("503 from Gemini"); } }, async (srv) => {
      assert.equal((await srv.post("/career/analyze", valid)).status, 502);
    });
  });

  test("502 when the final message is empty or not an AI message", async () => {
    for (const messages of [[new AIMessage("")], [], [{ type: "tool", content: "x" }]]) {
      await withApp({ invoke: async () => ({ messages }) }, async (srv) => {
        assert.equal((await srv.post("/career/analyze", valid)).status, 502);
      });
    }
  });

  test("array content parts are joined into the final text", async () => {
    const msg = new AIMessage({ content: [{ type: "text", text: "Roadmap " }, { type: "text", text: "here" }] });
    await withApp({ invoke: async () => ({ messages: [msg] }) }, async (srv) => {
      const res = await srv.post("/career/analyze", valid);
      assert.equal(res.status, 200);
      assert.ok(res.body.response.startsWith("Roadmap here"));
    });
  });
});
