// Helper for `npm run evidence`: runs scenarios against the Express app and
// writes sanitized request/response pairs, model-input traces and database
// counts to ../evidence/*.md.
//   - Uses the real Gemini model if GEMINI_API_KEY is set, otherwise a fake one
//     (the file is then clearly labelled "Mock model run").
//   - Uses MONGO_URI / MONGODB_URI if set, otherwise an in-memory MongoDB.
//     EVIDENCE_FRESH_DB=1 empties this app's collections first (only use it on
//     a database dedicated to this assignment).
//   - Real model calls are spaced (EVIDENCE_MODEL_GAP_MS, default 12000) and a
//     failed call is retried once after 60 s (free-tier rate limits).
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

/** Human-readable database label (never contains credentials). */
export function describeDatabase(uri) {
  if (!uri) return "in-memory MongoDB (mongodb-memory-server)";
  const dbName = mongoose.connection.name;
  if (/\.mongodb\.net/i.test(uri)) {
    const cluster = uri.match(/@([^./]+)\./)?.[1] ?? "cluster";
    return `MongoDB Atlas (M0, ap-south-1) — cluster \`${cluster}\`, database \`${dbName}\` (credentials redacted)`;
  }
  return `configured MONGO_URI, database \`${dbName}\` (credentials redacted)`;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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
  const freshDb = Boolean(uri && process.env.EVIDENCE_FRESH_DB === "1");
  if (freshDb) await Promise.all(Object.values(mongoose.models).map((m) => m.deleteMany({})));

  const realModel = Boolean(process.env.GEMINI_API_KEY);
  const fake = { reply: fakeReply, async invoke(messages) { return { text: await fake.reply(messages) }; } };
  const base = realModel ? getLlm() : fake;
  let traces = [];
  let failNext = false;
  const gap = Number(process.env.EVIDENCE_MODEL_GAP_MS ?? 12000);
  let lastCall = 0;
  // Recording wrapper: logs roles and sizes of what the model receives.
  setLlm({
    async invoke(messages) {
      traces.push(messages.map((m) => ({
        role: m.role,
        chars: m.content.length,
        preview: m.role === "system" ? "(system prompt)" : m.content.slice(0, 300),
      })));
      if (failNext) { failNext = false; throw new Error("Simulated provider failure"); }
      if (!realModel) return base.invoke(messages);
      for (let attempt = 1; ; attempt++) {
        const wait = lastCall + gap - Date.now();
        if (wait > 0) await sleep(wait);
        lastCall = Date.now();
        try {
          return await base.invoke(messages);
        } catch (err) {
          if (attempt >= 2) throw err;
          console.warn("Model call failed, retrying in 60 s:", err.message);
          await sleep(60000);
        }
      }
    },
  });

  const lines = [
    `# ${title}`,
    "",
    realModel
      ? "> **Real model run** (GEMINI_API_KEY set). Generated text differs between runs."
      : "> **Mock model run (no GEMINI_API_KEY)** — model replies come from a fake model. Re-run `npm run evidence` with a real key to replace this file.",
    `> Database: ${describeDatabase(uri)}.${freshDb ? " Collections were emptied at the start of the run (EVIDENCE_FRESH_DB=1)." : ""}`,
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
