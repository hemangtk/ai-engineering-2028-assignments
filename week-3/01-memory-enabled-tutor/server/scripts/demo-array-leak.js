// Offline demonstration of the three memory stages with SYNTHETIC data.
// Uses a fake model (no API key, no network) that records its input, so we can
// print exactly which messages each stage would send to Gemini.
//
// Run: npm run demo:array
import { createApp } from "../app.js";
import { setLlm } from "../services/llm.service.js";

const received = [];
setLlm({
  async invoke(messages) {
    received.push(messages);
    return { text: `(fake reply ${received.length})` };
  },
});

const server = createApp().listen(0);
const base = `http://127.0.0.1:${server.address().port}`;

async function post(path, body) {
  const res = await fetch(base + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

function show(title) {
  const last = received.at(-1);
  console.log(`\n--- ${title}: model received ${last.length} messages`);
  for (const m of last) {
    const text = m.role === "system" ? "<system prompt>" : m.content;
    console.log(`   ${m.role.padEnd(9)} ${text}`);
  }
}

const A1 = "My preferred language is JavaScript.";
const B1 = "My preferred language is Python.";
const ASK = "Which language do I prefer?";

console.log("\n===== STAGE 1: stateless =====");
await post("/api/stages/stateless/chat", { conversationId: "chat-a", prompt: A1 });
await post("/api/stages/stateless/chat", { conversationId: "chat-a", prompt: ASK });
show("chat-a follow-up (no history at all)");

console.log("\n===== STAGE 2: one global array (UNSAFE) =====");
await post("/api/stages/array/chat", { conversationId: "chat-a", prompt: A1 });
await post("/api/stages/array/chat", { conversationId: "chat-b", prompt: B1 });
await post("/api/stages/array/chat", { conversationId: "chat-b", prompt: ASK });
show("chat-b follow-up (LEAK: contains chat-a's message)");

console.log("\n===== STAGE 3: Map keyed by conversationId =====");
await post("/api/tutor/chat", { conversationId: "chat-a", prompt: A1 });
await post("/api/tutor/chat", { conversationId: "chat-b", prompt: B1 });
await post("/api/tutor/chat", { conversationId: "chat-b", prompt: ASK });
show("chat-b follow-up (only chat-b history)");

server.close();
