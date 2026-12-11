import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  getHistory,
  appendTurn,
  clearConversation,
  hasConversation,
  conversationCount,
  clearAllConversations,
} from "../services/memory.service.js";

beforeEach(() => clearAllConversations());

test("unseen ID returns an empty history", () => {
  assert.deepEqual(getHistory("never-used"), []);
  assert.equal(hasConversation("never-used"), false);
});

test("appendTurn stores user then assistant in order", () => {
  appendTurn("a", "q1", "r1");
  appendTurn("a", "q2", "r2");
  assert.deepEqual(getHistory("a"), [
    { role: "user", content: "q1" },
    { role: "assistant", content: "r1" },
    { role: "user", content: "q2" },
    { role: "assistant", content: "r2" },
  ]);
});

test("conversations are isolated by ID", () => {
  appendTurn("a", "I like JavaScript", "ok");
  appendTurn("b", "I like Python", "ok");
  assert.equal(getHistory("a")[0].content, "I like JavaScript");
  assert.equal(getHistory("b")[0].content, "I like Python");
  assert.equal(getHistory("b").length, 2);
  assert.equal(conversationCount(), 2);
});

test("getHistory returns a copy that cannot mutate stored memory", () => {
  appendTurn("a", "q", "r");
  const copy = getHistory("a");
  copy.push({ role: "user", content: "injected" });
  copy[0].content = "changed";
  assert.deepEqual(getHistory("a"), [
    { role: "user", content: "q" },
    { role: "assistant", content: "r" },
  ]);
});

test("clearConversation removes only the selected conversation", () => {
  appendTurn("a", "qa", "ra");
  appendTurn("b", "qb", "rb");
  assert.equal(clearConversation("a"), true);
  assert.deepEqual(getHistory("a"), []);
  assert.equal(getHistory("b").length, 2);
  assert.equal(clearConversation("a"), false); // already gone
});

test("clearing everything simulates a restart: all histories disappear", () => {
  appendTurn("a", "qa", "ra");
  appendTurn("b", "qb", "rb");
  clearAllConversations();
  assert.equal(conversationCount(), 0);
});
