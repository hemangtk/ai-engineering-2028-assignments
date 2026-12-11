// npm run evidence — runs the Assignment 01 scenarios and writes
// ../evidence/tutor-scenarios.md. Uses Gemini when GEMINI_API_KEY is set,
// otherwise a clearly labelled mock model.
import "dotenv/config";
import { fileURLToPath } from "node:url";
import { createApp } from "../app.js";
import { getHistory, clearAllConversations } from "../services/memory.service.js";
import { resetSharedHistory } from "../services/arrayMemory.demo.js";
import { installRecordingModel, createReport } from "./evidence-lib.js";

process.env.TRACE_LOGS = "off";
const recorder = installRecordingModel();
const report = createReport("Assignment 01 evidence — memory-enabled tutor", recorder);
report.setApp(createApp());
const chat = (label, conversationId, prompt) =>
  report.call(label, "POST", "/api/tutor/chat", { conversationId, prompt });

report.heading("Stage 1 — stateless (system + current prompt only)");
await report.call("Stateless 1: state a preference", "POST", "/api/stages/stateless/chat", { prompt: "My preferred language is JavaScript." });
await report.call("Stateless 2: follow-up cannot see the previous turn", "POST", "/api/stages/stateless/chat", { prompt: "Which language do I prefer?" });

report.heading("Stage 2 — one global array (shared-history leak)");
resetSharedHistory();
await report.call("Array: chat-a states JavaScript", "POST", "/api/stages/array/chat", { conversationId: "chat-a", prompt: "My preferred language is JavaScript." });
await report.call("Array: chat-b asks — LEAK, receives chat-a's message", "POST", "/api/stages/array/chat", { conversationId: "chat-b", prompt: "Which language do I prefer?" });

report.heading("Stage 3 — Map keyed by conversationId (final)");
clearAllConversations();
await chat("A1: chat-a states JavaScript", "chat-a", "My preferred language is JavaScript.");
await chat("A2: chat-a recalls (history = A only)", "chat-a", "Which language do I prefer?");
await chat("B1: chat-b states Python", "chat-b", "My preferred language is Python.");
await chat("B2: chat-b recalls Python, never sees A", "chat-b", "Which language do I prefer?");
await chat("A3: simplify the previous example (uses previous assistant message)", "chat-a", "Show a tiny closure example in my preferred language.");
await chat("A4: follow-up", "chat-a", "Simplify the previous example.");

report.heading("Clear one conversation");
await report.call("DELETE chat-a", "DELETE", "/api/tutor/conversations/chat-a");
await chat("chat-a after clear starts with empty history", "chat-a", "Which language do I prefer?");
await chat("chat-b unaffected by clearing chat-a", "chat-b", "Remind me which language I prefer.");

report.heading("Invalid input (400, no model call)");
await report.call("Missing conversationId", "POST", "/api/tutor/chat", { prompt: "hello" });
await report.call("Invalid ID characters", "POST", "/api/tutor/chat", { conversationId: "bad id!", prompt: "hello" });
await report.call("Empty prompt", "POST", "/api/tutor/chat", { conversationId: "chat-a", prompt: "   " });

report.heading("Model failure (simulated provider error)");
const before = getHistory("chat-b").length;
recorder.fail = true;
await chat("chat-b while the provider fails", "chat-b", "This turn should not be stored.");
recorder.fail = false;
report.note(`Stored chat-b messages before: ${before}, after: ${getHistory("chat-b").length} (unchanged).`);

report.heading("Restart (simulated)");
clearAllConversations();
report.note("The Map lives in process RAM. Clearing it is what a process restart does; a real restart must be shown manually (stop/start `npm run dev`).");
await chat("chat-b after restart has no history", "chat-b", "Which language do I prefer?");

report.write(fileURLToPath(new URL("../../evidence/tutor-scenarios.md", import.meta.url)));
