import { test, before, after, beforeEach, mock } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { createApp } from "../app.js";
import { setLlm } from "../services/llm.service.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import { createFakeModel } from "./helpers/fakeModel.js";

process.env.TRACE_LOGS = "off";

let mongo;
let uri;
let app;
let fake;

before(async () => {
  mongo = await MongoMemoryServer.create();
  uri = mongo.getUri();
  await mongoose.connect(uri);
  await Message.syncIndexes();
});
after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});
beforeEach(async () => {
  await Conversation.deleteMany({});
  await Message.deleteMany({});
  fake = createFakeModel();
  setLlm(fake);
  app = createApp();
});

const chat = (conversationId, prompt, target = app) =>
  request(target).post("/api/tutor/chat").send({ conversationId, prompt });

test("fresh ID, first successful turn: 1 conversation + 2 messages", async () => {
  const res = await chat("conv-a", "My preferred language is JavaScript.");
  assert.equal(res.status, 200);
  assert.equal(res.body.conversationId, "conv-a");
  assert.equal(await Conversation.countDocuments(), 1);
  assert.equal(await Message.countDocuments({ conversationId: "conv-a" }), 2);
});

test("second turn: same metadata, 4 messages, original title kept, history sent to model", async () => {
  await chat("conv-a", "My preferred language is JavaScript.");
  const first = await Conversation.findById("conv-a").lean();
  await new Promise((r) => setTimeout(r, 5));
  await chat("conv-a", "Which language do I prefer?");
  const second = await Conversation.findById("conv-a").lean();

  assert.equal(await Conversation.countDocuments(), 1);
  assert.equal(await Message.countDocuments({ conversationId: "conv-a" }), 4);
  assert.equal(second.title, "My preferred language is JavaScript.");
  assert.ok(second.updatedAt > first.updatedAt);
  assert.equal(second.createdAt.getTime(), first.createdAt.getTime());

  const input = fake.lastCall();
  assert.deepEqual(input.map((m) => m.role), ["system", "user", "assistant", "user"]);
  assert.equal(input.filter((m) => m.content === "Which language do I prefer?").length, 1);
  // Model input contains only role/content — no _id, timestamps or conversationId.
  assert.deepEqual(Object.keys(input[1]).sort(), ["content", "role"]);
});

test("title is the first prompt truncated to 100 characters", async () => {
  await chat("conv-long", "x".repeat(150));
  const conv = await Conversation.findById("conv-long").lean();
  assert.equal(conv.title.length, 100);
});

test("restart: new app instance + reconnected DB still uses stored history", async () => {
  await chat("conv-a", "My preferred language is JavaScript.");
  await mongoose.disconnect(); // "stop the server"
  await mongoose.connect(uri); // "start it again" with the same database
  const restartedApp = createApp();
  const res = await chat("conv-a", "Which language do I prefer?", restartedApp);
  assert.equal(res.status, 200);
  assert.equal(fake.lastCall()[1].content, "My preferred language is JavaScript.");
});

test("different ID gets no messages from the first conversation", async () => {
  await chat("conv-a", "My preferred language is JavaScript.");
  await chat("conv-b", "Which language do I prefer?");
  assert.deepEqual(fake.lastCall().map((m) => m.role), ["system", "user"]);
  assert.equal(await Message.countDocuments({ conversationId: "conv-b" }), 2);
});

test("GET /api/conversations lists titles, latest activity first", async () => {
  await chat("conv-a", "First chat about closures");
  await new Promise((r) => setTimeout(r, 5));
  await chat("conv-b", "Second chat about promises");
  await new Promise((r) => setTimeout(r, 5));
  await chat("conv-a", "Follow-up in the first chat");

  const res = await request(app).get("/api/conversations");
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.map((c) => c.id), ["conv-a", "conv-b"]);
  assert.equal(res.body[0].title, "First chat about closures");
  assert.deepEqual(Object.keys(res.body[0]).sort(), ["id", "title", "updatedAt"]);
});

test("GET messages returns chronological role/content; unknown → 404; invalid → 400", async () => {
  await chat("conv-a", "q1");
  await chat("conv-a", "q2");
  const ok = await request(app).get("/api/conversations/conv-a/messages");
  assert.equal(ok.status, 200);
  assert.deepEqual(ok.body, {
    conversationId: "conv-a",
    messages: [
      { role: "user", content: "q1" },
      { role: "assistant", content: "Reply 1 to: q1" },
      { role: "user", content: "q2" },
      { role: "assistant", content: "Reply 2 to: q2" },
    ],
  });
  assert.equal((await request(app).get("/api/conversations/unknown-id/messages")).status, 404);
  assert.equal((await request(app).get("/api/conversations/bad%20id/messages")).status, 400);
  assert.equal(fake.calls.length, 2); // GET routes never call the model
});

test("equal createdAt values are ordered by _id (tie-breaker)", async () => {
  const at = new Date("2026-12-01T10:00:00.000Z");
  const ids = [1, 2, 3].map((n) => new mongoose.Types.ObjectId(n.toString(16).padStart(24, "0")));
  await Conversation.create({ _id: "conv-tie", title: "tie" });
  // Insert in reverse order with identical timestamps, bypassing automatic timestamps.
  await Message.collection.insertMany([
    { _id: ids[2], conversationId: "conv-tie", role: "user", content: "third", createdAt: at, updatedAt: at },
    { _id: ids[0], conversationId: "conv-tie", role: "user", content: "first", createdAt: at, updatedAt: at },
    { _id: ids[1], conversationId: "conv-tie", role: "assistant", content: "second", createdAt: at, updatedAt: at },
  ]);
  const res = await request(app).get("/api/conversations/conv-tie/messages");
  assert.deepEqual(res.body.messages.map((m) => m.content), ["first", "second", "third"]);
});

test("provider failure / empty output → 502 and no documents written", async () => {
  await chat("conv-a", "first");
  fake.mode = "throw";
  assert.equal((await chat("conv-a", "second")).status, 502);
  fake.mode = "empty";
  assert.equal((await chat("conv-new", "hello")).status, 502);
  assert.equal(await Message.countDocuments(), 2);
  assert.equal(await Conversation.countDocuments(), 1);
});

test("invalid ID / empty prompt → 400 without model call or writes", async () => {
  for (const body of [{ prompt: "hi" }, { conversationId: "a b", prompt: "hi" }, { conversationId: "ok", prompt: " " }]) {
    assert.equal((await request(app).post("/api/tutor/chat").send(body)).status, 400);
  }
  assert.equal(fake.calls.length, 0);
  assert.equal(await Message.countDocuments(), 0);
});

test("database unavailable → controlled 500, no model call, no false success", async () => {
  mongoose.set("bufferTimeoutMS", 300);
  await mongoose.disconnect();
  try {
    const res = await chat("conv-a", "hello");
    assert.equal(res.status, 500);
    assert.deepEqual(res.body, { error: "Server error" });
    assert.equal(fake.calls.length, 0);
    assert.equal((await request(app).get("/api/conversations")).status, 500);
  } finally {
    await mongoose.connect(uri);
    mongoose.set("bufferTimeoutMS", 10000);
  }
});

test("write failure after a successful model call → 500 (not 502), no success", async () => {
  const insert = mock.method(Message, "insertMany", async () => {
    throw Object.assign(new Error("simulated write failure"), { name: "MongoServerError" });
  });
  const res = await chat("conv-a", "hello");
  insert.mock.restore();
  assert.equal(res.status, 500);
  assert.equal(fake.calls.length, 1);
  assert.equal(await Message.countDocuments(), 0);
});

test("DELETE removes the conversation and its messages (204)", async () => {
  await chat("conv-a", "hello");
  await chat("conv-b", "hello b");
  assert.equal((await request(app).delete("/api/tutor/conversations/conv-a")).status, 204);
  assert.equal((await request(app).get("/api/conversations/conv-a/messages")).status, 404);
  assert.equal(await Message.countDocuments({ conversationId: "conv-b" }), 2);
});
