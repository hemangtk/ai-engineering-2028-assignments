// npm run evidence — replays what the React client sends (one UUID per chat,
// created once by New Chat) and writes ../evidence/multi-chat-scenarios.md.
// Uses Gemini when GEMINI_API_KEY is set, otherwise a clearly labelled mock.
import "dotenv/config";
import { fileURLToPath } from "node:url";
import { createApp } from "../app.js";
import { getHistory } from "../services/memory.service.js";
import { installRecordingModel, createReport } from "./evidence-lib.js";

process.env.TRACE_LOGS = "off";
const recorder = installRecordingModel();
const report = createReport("Assignment 02 evidence — multi-conversation chat (server side)", recorder);
report.setApp(createApp());
const chat = (label, conversationId, prompt) =>
  report.call(label, "POST", "/api/tutor/chat", { conversationId, prompt });

// Same as the New Chat handler: crypto.randomUUID() once per chat.
const chatA = crypto.randomUUID();
const chatB = crypto.randomUUID();
report.note(`Chat A ID: \`${chatA}\`  \nChat B ID: \`${chatB}\` (random per run)`);

report.heading("Chat A — two messages, same UUID");
await chat("A1", chatA, "My preferred language is JavaScript.");
await chat("A2 (same ID as A1)", chatA, "Which language do I prefer?");

report.heading("Chat B — new ID, blank history");
await chat("B1: question that refers only to A", chatB, "Which language did I say I prefer?");

report.heading("Switch back to A — follow-up uses A's ID and history");
await chat("A3", chatA, "Give me a one-line example in that language.");

report.heading("Failed request (simulated provider error) — client shows an error, no reply");
const before = getHistory(chatA).length;
recorder.fail = true;
await chat("A4 while the provider fails", chatA, "This should fail.");
recorder.fail = false;
report.note(`Server-side history for chat A before: ${before}, after: ${getHistory(chatA).length} (unchanged). The React client marks the question "Not delivered" and shows the error text; it never inserts an assistant bubble.`);

report.heading("Invalid input");
await chat("Empty prompt (the UI also disables Send)", chatA, "   ");

report.heading("Bonus — Delete chat B (server memory for that ID)");
await report.call("DELETE chat B", "DELETE", `/api/tutor/conversations/${chatB}`);

report.heading("Manual browser checks (student action — screenshots required)");
report.note(`These cannot be produced by a script. Capture them in the browser (DevTools → Network) with a real key:
- [ ] Chat A: two requests show the same \`conversationId\` in the payload.
- [ ] New Chat B: different UUID, blank transcript, two entries in the chat list.
- [ ] Switch back to A: transcript restored; next request uses A's UUID.
- [ ] While "Tutor is thinking…", New Chat / other chats / Send are disabled.
- [ ] Backend 502 (e.g. invalid key): red error, question marked "Not delivered", no tutor bubble.
- [ ] Refresh: chat list is empty (no browser persistence claimed).`);

report.write(fileURLToPath(new URL("../../evidence/multi-chat-scenarios.md", import.meta.url)));
