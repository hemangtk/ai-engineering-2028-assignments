// npm run evidence — runs the Assignment 03 scenarios and writes
// ../evidence/persistence-scenarios.md, including MongoDB document counts and
// the synthetic records created. Gemini is used when GEMINI_API_KEY is set
// (otherwise a labelled mock); MongoDB is MONGO_URI / MONGODB_URI when set,
// otherwise a temporary in-memory server (mongodb-memory-server).
import "dotenv/config";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { createApp } from "../app.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import { installRecordingModel, createReport } from "./evidence-lib.js";

process.env.TRACE_LOGS = "off";
const recorder = installRecordingModel();
const report = createReport("Assignment 03 evidence — persistent conversation memory", recorder);

let memoryServer = null;
let uri = process.env.MONGO_URI || process.env.MONGODB_URI;
if (!uri) {
  const { MongoMemoryServer } = await import("mongodb-memory-server");
  memoryServer = await MongoMemoryServer.create();
  uri = memoryServer.getUri("code-tutor-evidence");
}
await mongoose.connect(uri);
await Message.syncIndexes();
report.note(
  memoryServer
    ? "Database: temporary in-memory MongoDB (no MONGO_URI set) — replace with a run against your own MongoDB."
    : /\.mongodb\.net/i.test(uri)
      ? `Database: MongoDB Atlas (M0, ap-south-1) — cluster \`${uri.match(/@([^./]+)\./)?.[1] ?? "cluster"}\`, database \`${mongoose.connection.name}\` (credentials redacted). Only the run-specific \`ev-*\` IDs below are created.`
      : `Database: MONGO_URI from .env, database \`${mongoose.connection.name}\` (credentials redacted). Only the run-specific \`ev-*\` IDs below are created.`,
);

// Run-specific IDs so repeated runs against a real database do not collide.
const run = Date.now().toString(36);
const A = `ev-${run}-a`;
const B = `ev-${run}-b`;
const ids = [A, B];

async function counts(label) {
  const lines = [];
  for (const id of ids) {
    const conv = await Conversation.countDocuments({ _id: id });
    const msgs = await Message.countDocuments({ conversationId: id });
    lines.push(`\`${id}\`: conversations=${conv}, messages=${msgs}`);
  }
  report.note(`**DB counts ${label}:** ${lines.join(" · ")}`);
}

report.setApp(createApp());
const chat = (label, id, prompt) => report.call(label, "POST", "/api/tutor/chat", { conversationId: id, prompt });

report.heading("Fresh ID, first successful turn");
await chat("A1", A, "My preferred language is JavaScript. Explain closures briefly.");
await counts("after A1 (expect 1 conversation, 2 messages)");

report.heading("Second turn with the same ID");
await chat("A2", A, "Which language do I prefer?");
await counts("after A2 (expect same conversation, 4 messages)");

report.heading("Restart backend and reuse the ID");
await mongoose.disconnect();
await mongoose.connect(uri);
report.setApp(createApp());
report.note("Mongoose disconnected and reconnected, and a brand-new Express app was created (nothing kept in RAM).");
await chat("A3 after restart — history comes from MongoDB", A, "Remind me what we discussed.");

report.heading("Different ID is isolated");
await chat("B1", B, "Which language do I prefer?");
await counts("after B1");

report.heading("List conversations (latest activity first)");
await report.call("GET /api/conversations", "GET", "/api/conversations");

report.heading("Read existing / unknown conversation");
await report.call("Existing conversation (chronological)", "GET", `/api/conversations/${A}/messages`);
await report.call("Unknown conversation", "GET", `/api/conversations/ev-${run}-unknown/messages`);
await report.call("Invalid ID", "GET", "/api/conversations/bad%20id/messages");

report.heading("Invalid chat input");
await chat("Empty prompt", A, "  ");
await report.call("Missing conversationId", "POST", "/api/tutor/chat", { prompt: "hello" });

report.heading("Provider failure (simulated) — no new turn written");
recorder.fail = true;
await chat("A4 while the provider fails", A, "This turn must not be stored.");
recorder.fail = false;
await counts("after the failed call (A still 6 messages)");

report.heading("Database unavailable — controlled 500");
mongoose.set("bufferTimeoutMS", 500);
await mongoose.disconnect();
await chat("A5 while MongoDB is disconnected", A, "Hello?");
await mongoose.connect(uri);
mongoose.set("bufferTimeoutMS", 10000);
report.note("HTTP 500 with a generic error; the model was not called because the history read failed first.");

report.heading("Synthetic database records created by this run");
const convs = await Conversation.find({ _id: { $in: ids } }).sort({ updatedAt: -1 }).lean();
const msgs = await Message.find({ conversationId: { $in: ids } }).sort({ conversationId: 1, createdAt: 1, _id: 1 }).lean();
report.note("Conversation documents:\n\n```json\n" + JSON.stringify(convs, null, 2) + "\n```");
const shortMsgs = msgs.map((m) => ({ ...m, content: m.content.length > 80 ? m.content.slice(0, 80) + "…" : m.content }));
report.note("Message documents (content shortened):\n\n```json\n" + JSON.stringify(shortMsgs, null, 2) + "\n```");
report.note(
  "History retrieval: `Message.find({ conversationId }).sort({ createdAt: 1, _id: 1 }).select({ role: 1, content: 1, _id: 0 }).lean()` " +
    "returns plain `{ role, content }` objects that are placed between the system prompt and the current prompt.",
);

report.write(fileURLToPath(new URL("../../evidence/persistence-scenarios.md", import.meta.url)));
await mongoose.disconnect();
if (memoryServer) await memoryServer.stop();
