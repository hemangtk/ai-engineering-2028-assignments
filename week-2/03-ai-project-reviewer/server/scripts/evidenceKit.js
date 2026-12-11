// Helper for `npm run evidence`: runs scenarios against the Express app and
// writes sanitized request/response pairs, model-input traces and database
// counts to ../evidence/*.md.
//   - Uses the real Gemini model if GEMINI_API_KEY is set, otherwise a fake one
//     (the file is then clearly labelled "Mock model run").
//   - Uses MONGO_URI / MONGODB_URI if set, otherwise an in-memory MongoDB.
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import request from "supertest";
import { getLlm, setLlm } from "../services/llm.service.js";

const EVIDENCE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../evidence");
const MAX_SHOWN = 700;

export function redact(text) {
  let out = String(text)
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, "<redacted-api-key>")
    .replace(/sk-[A-Za-z0-9_-]{16,}/g, "<redacted-api-key>")
    .replace(/(mongodb(?:\+srv)?:\/\/)[^@\s/]+@/g, "$1<redacted>@");
  const key = process.env.GEMINI_API_KEY;
  if (key && key.length > 6) out = out.split(key).join("<redacted-api-key>");
  return out;
}

function shorten(value) {
  return JSON.parse(JSON.stringify(value ?? null, (k, v) =>
    typeof v === "string" && v.length > MAX_SHOWN ? `${v.slice(0, MAX_SHOWN)}… [${v.length} chars total]` : v));
}

const json = (value) => "```json\n" + redact(JSON.stringify(shorten(value), null, 2)) + "\n```";

export async function startEvidence({ title, fakeReply }) {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  let memoryServer = null;
  if (uri) {
    await mongoose.connect(uri);
  } else {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    memoryServer = await MongoMemoryServer.create();
    await mongoose.connect(memoryServer.getUri());
  }
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));

  const realModel = Boolean(process.env.GEMINI_API_KEY);
  const fake = { reply: fakeReply, async invoke(messages) { return { text: await fake.reply(messages) }; } };
  const base = realModel ? getLlm() : fake;
  let traces = [];
  let failNext = false;
  // Recording wrapper: logs roles and sizes of what the model receives.
  setLlm({
    async invoke(messages) {
      traces.push(messages.map((m) => ({
        role: m.role,
        chars: m.content.length,
        preview: m.role === "system" ? "(system prompt)" : m.content.slice(0, 300),
      })));
      if (failNext) { failNext = false; throw new Error("Simulated provider failure"); }
      return base.invoke(messages);
    },
  });

  const lines = [
    `# ${title}`,
    "",
    realModel
      ? "> **Real model run** (GEMINI_API_KEY set). Generated text differs between runs."
      : "> **Mock model run (no GEMINI_API_KEY)** — model replies come from a fake model. Re-run `npm run evidence` with a real key to replace this file.",
    `> Database: ${uri ? "configured MONGO_URI (credentials redacted)" : "in-memory MongoDB (mongodb-memory-server)"}.`,
    `> Generated: ${new Date().toISOString()}`,
    "",
  ];

  return {
    realModel,
    fake,
    /** Make the next model call throw (simulated provider failure, works in both modes). */
    failNextModelCall() { failNext = true; },
    heading(text, note) {
      lines.push(`## ${text}`, "");
      if (note) lines.push(note, "");
    },
    note(text) { lines.push(redact(text), ""); },
    async call(app, method, url, body) {
      traces = [];
      let req = request(app)[method.toLowerCase()](url);
      if (body !== undefined) req = req.send(body);
      const res = await req;
      lines.push(`**Request** \`${method} ${url}\``);
      if (body !== undefined) lines.push(json(body));
      lines.push(`**Response** \`HTTP ${res.status}\``, res.status === 204 ? "_(no body)_" : json(res.body));
      if (traces.length) {
        lines.push("**Model input trace** (roles, sizes, preview of non-system messages):");
        traces.forEach((t, i) => lines.push(json({ call: i + 1, messages: t })));
      } else {
        lines.push("_Model was not called._");
      }
      lines.push("");
      return res;
    },
    async counts(models) {
      const rows = await Promise.all(models.map(async (m) => `| ${m.modelName} | ${await m.countDocuments()} |`));
      lines.push("| Collection | Documents |", "| --- | ---: |", ...rows, "");
    },
    async records(label, docs) {
      lines.push(`**${label}**`, json(docs), "");
    },
    async finish(fileName) {
      fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
      const file = path.join(EVIDENCE_DIR, fileName);
      fs.writeFileSync(file, lines.join("\n"));
      await mongoose.disconnect();
      await memoryServer?.stop();
      console.log("Evidence written to", path.relative(process.cwd(), file));
    },
  };
}
