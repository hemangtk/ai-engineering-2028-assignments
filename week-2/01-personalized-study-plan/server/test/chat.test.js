import { test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../app.js";
import { useFakeModel } from "./helpers.js";

// /api/ai/chat was only adapted (shared llm service, assistant role, 502 path).
const app = createApp();

test("chat stores the reply as an assistant message, and 502 leaves history unchanged", async () => {
  const fake = useFakeModel(() => "Closures keep access to outer variables.");
  await request(app).post("/api/ai/chat").send({ conversationId: "c1", prompt: "What is a closure?" }).expect(200);
  fake.reply = () => { throw new Error("provider down"); };
  await request(app).post("/api/ai/chat").send({ conversationId: "c1", prompt: "Again?" }).expect(502);
  fake.reply = () => "Sure.";
  await request(app).post("/api/ai/chat").send({ conversationId: "c1", prompt: "Example?" }).expect(200);
  const roles = fake.calls.at(-1).map((m) => m.role);
  assert.deepEqual(roles, ["system", "user", "assistant", "user"]);
  await request(app).post("/api/ai/chat").send({ prompt: "  " }).expect(400);
});
