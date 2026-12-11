import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../app.js";
import { setLlm } from "../services/llm.service.js";
import { clearAllConversations, getHistory } from "../services/memory.service.js";
import { resetSharedHistory } from "../services/arrayMemory.demo.js";
import { createFakeModel } from "./helpers/fakeModel.js";

process.env.TRACE_LOGS = "off";

let app;
let fake;
beforeEach(() => {
  fake = createFakeModel();
  setLlm(fake);
  clearAllConversations();
  resetSharedHistory();
  app = createApp();
});

const chat = (conversationId, prompt) =>
  request(app).post("/api/tutor/chat").send({ conversationId, prompt });

test("successful chat returns the same conversationId and a response", async () => {
  const res = await chat("chat-1", "Explain closures with a small example.");
  assert.equal(res.status, 200);
  assert.equal(res.body.conversationId, "chat-1");
  assert.match(res.body.response, /Reply 1/);
});

test("model input = system once, history in order, current prompt exactly once", async () => {
  await chat("chat-a", "My preferred language is JavaScript.");
  await chat("chat-a", "Which language do I prefer?");
  const input = fake.lastCall();
  assert.deepEqual(input.map((m) => m.role), ["system", "user", "assistant", "user"]);
  assert.equal(input.filter((m) => m.role === "system").length, 1);
  assert.equal(input[1].content, "My preferred language is JavaScript.");
  assert.equal(input.filter((m) => m.content === "Which language do I prefer?").length, 1);
});

test("follow-up can use the previous assistant message", async () => {
  await chat("chat-a", "Show a closure example");
  await chat("chat-a", "Simplify the previous example");
  const input = fake.lastCall();
  assert.equal(input[2].role, "assistant");
  assert.equal(input[2].content, "Reply 1 to: Show a closure example");
});

test("chat A and chat B are isolated", async () => {
  await chat("chat-a", "My preferred language is JavaScript.");
  await chat("chat-b", "My preferred language is Python.");
  await chat("chat-b", "Which language do I prefer?");
  const text = fake.lastCall().slice(1).map((m) => m.content).join("\n");
  assert.match(text, /Python/);
  assert.doesNotMatch(text, /JavaScript/);
});

test("DELETE clears only the selected conversation (204)", async () => {
  await chat("chat-a", "A1");
  await chat("chat-b", "B1");
  const del = await request(app).delete("/api/tutor/conversations/chat-a");
  assert.equal(del.status, 204);
  assert.deepEqual(getHistory("chat-a"), []);

  await chat("chat-a", "A again");
  assert.deepEqual(fake.lastCall().map((m) => m.role), ["system", "user"]);

  await chat("chat-b", "B2");
  assert.deepEqual(fake.lastCall().map((m) => m.content).slice(1, 3), ["B1", "Reply 2 to: B1"]);
});

test("DELETE with an invalid ID returns 400", async () => {
  const res = await request(app).delete("/api/tutor/conversations/" + "x".repeat(101));
  assert.equal(res.status, 400);
});

test("missing ID, bad ID characters and empty prompt return 400 without a model call", async () => {
  const cases = [
    { prompt: "hi" },
    { conversationId: "", prompt: "hi" },
    { conversationId: "has space", prompt: "hi" },
    { conversationId: "a".repeat(101), prompt: "hi" },
    { conversationId: 42, prompt: "hi" },
    { conversationId: "chat-1" },
    { conversationId: "chat-1", prompt: "   " },
    { conversationId: "chat-1", prompt: "x".repeat(4001) },
  ];
  for (const body of cases) {
    const res = await request(app).post("/api/tutor/chat").send(body);
    assert.equal(res.status, 400, JSON.stringify(body).slice(0, 60));
  }
  assert.equal(fake.calls.length, 0);
});

test("malformed JSON returns 400", async () => {
  const res = await request(app)
    .post("/api/tutor/chat")
    .set("Content-Type", "application/json")
    .send('{"conversationId": "x",');
  assert.equal(res.status, 400);
});

test("provider failure returns 502 and leaves history unchanged", async () => {
  await chat("chat-a", "first");
  const before = getHistory("chat-a");
  fake.mode = "throw";
  const res = await chat("chat-a", "second");
  assert.equal(res.status, 502);
  assert.deepEqual(res.body, { error: "AI service failed" });
  assert.deepEqual(getHistory("chat-a"), before);
});

test("empty model output returns 502 and stores nothing", async () => {
  fake.mode = "empty";
  const res = await chat("chat-new", "hello");
  assert.equal(res.status, 502);
  assert.deepEqual(getHistory("chat-new"), []);
});

test("missing GEMINI_API_KEY becomes a controlled 502 (lazy model creation)", async () => {
  const saved = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  setLlm(null);
  const res = await chat("chat-a", "hello");
  assert.equal(res.status, 502);
  if (saved !== undefined) process.env.GEMINI_API_KEY = saved;
});

test("STAGE 1 stateless: follow-up has no previous messages", async () => {
  await request(app).post("/api/stages/stateless/chat").send({ prompt: "I like JavaScript" });
  await request(app).post("/api/stages/stateless/chat").send({ prompt: "Which language?" });
  assert.deepEqual(fake.lastCall().map((m) => m.role), ["system", "user"]);
});

test("STAGE 2 global array: chat B leaks chat A's history", async () => {
  await request(app).post("/api/stages/array/chat").send({ conversationId: "chat-a", prompt: "I like JavaScript" });
  await request(app).post("/api/stages/array/chat").send({ conversationId: "chat-b", prompt: "Which language?" });
  const text = fake.lastCall().map((m) => m.content).join("\n");
  assert.match(text, /I like JavaScript/); // the bug the Map fixes
});
