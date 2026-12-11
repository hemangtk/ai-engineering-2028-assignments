// Helpers for `npm run evidence`: run documented scenarios against the app
// with supertest and write sanitized request/response pairs + model-input
// traces to a Markdown file.
import fs from "node:fs";
import path from "node:path";
import request from "supertest";
import { getLlm, setLlm } from "../services/llm.service.js";

const PREVIEW = 70;
const MAX_RESPONSE = 700;

// Remove anything that looks like a credential before writing to disk.
export function redact(text) {
  let out = text
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, "<redacted-api-key>")
    .replace(/sk-[A-Za-z0-9_-]{10,}/g, "<redacted-api-key>")
    .replace(/(mongodb(?:\+srv)?:\/\/)[^@\s/]+@/g, "$1<redacted-credentials>@");
  const key = process.env.GEMINI_API_KEY;
  if (key && key.length > 4) out = out.split(key).join("<redacted-api-key>");
  return out;
}

const short = (s, n = PREVIEW) => (s.length > n ? s.slice(0, n) + "…" : s);

// Wraps the real Gemini model (when GEMINI_API_KEY is set) or a fake one,
// and records a sanitized summary of every model input.
export function installRecordingModel() {
  const isReal = Boolean(process.env.GEMINI_API_KEY);
  const real = isReal ? getLlm() : null;
  const recorder = {
    isReal,
    calls: [],
    fail: false,
    lastCall: 0,
    async invoke(messages) {
      recorder.calls.push({
        roles: messages.map((m) => m.role),
        history: messages.length - 2,
        preview: messages
          .filter((m) => m.role !== "system")
          .map((m) => `${m.role}: ${short(m.content)}`),
      });
      if (recorder.fail) throw new Error("Simulated provider failure (evidence script)");
      if (real) {
        // Free tier: space real calls (EVIDENCE_MODEL_GAP_MS, default 12 s) and retry once after 60 s.
        const gap = Number(process.env.EVIDENCE_MODEL_GAP_MS ?? 12000);
        for (let attempt = 1; ; attempt++) {
          const wait = recorder.lastCall + gap - Date.now();
          if (wait > 0) await new Promise((r) => setTimeout(r, wait));
          recorder.lastCall = Date.now();
          try {
            return await real.invoke(messages);
          } catch (err) {
            if (attempt >= 2) throw err;
            console.warn("Model call failed, retrying in 60 s:", err.message);
            await new Promise((r) => setTimeout(r, 60000));
          }
        }
      }
      const earlier = messages.slice(1, -1).filter((m) => m.role === "user");
      const recalled = earlier.length
        ? ` Earlier user messages I can see: ${earlier.map((m) => `"${short(m.content, 50)}"`).join("; ")}.`
        : " I see no earlier messages in this conversation.";
      return { text: `[mock reply]${recalled} Current question: "${short(messages.at(-1).content, 60)}"` };
    },
  };
  setLlm(recorder);
  return recorder;
}

export function createReport(title, recorder) {
  const lines = [`# ${title}`, ""];
  lines.push(
    recorder.isReal
      ? "> **Real Gemini run** (GEMINI_API_KEY was set). Keys and URI credentials are redacted."
      : "> **Mock model run (no GEMINI_API_KEY) — replace with a real-key run.** Assistant text below comes from a fake model that only reports which earlier messages it received; application behaviour (status codes, history selection, storage) is real.",
    "",
    `Generated: ${new Date().toISOString()} by \`npm run evidence\`. Synthetic data only.`,
    "Model input traces list roles, message counts and short previews of the synthetic user/assistant messages (system prompt omitted).",
    "",
  );
  let app = null;

  return {
    setApp(newApp) {
      app = newApp;
    },
    heading(text) {
      lines.push(`## ${text}`, "");
    },
    note(text) {
      lines.push(text, "");
    },
    async call(label, method, url, body) {
      const before = recorder.calls.length;
      let req = request(app)[method.toLowerCase()](url);
      if (body !== undefined) req = req.send(body);
      const res = await req;
      const shown = res.body && typeof res.body.response === "string"
        ? { ...res.body, response: short(res.body.response, MAX_RESPONSE) }
        : res.body;
      lines.push(`### ${label}`, "", "```http", `${method} ${url}`);
      if (body !== undefined) lines.push(JSON.stringify(body, null, 2));
      lines.push("```", "", `Response: **HTTP ${res.status}**`, "");
      if (res.status !== 204) lines.push("```json", JSON.stringify(shown, null, 2), "```", "");
      const calls = recorder.calls.slice(before);
      if (!calls.length) lines.push("Model input: _no model call_", "");
      for (const c of calls) {
        lines.push(`Model input: ${c.roles.length} messages (history ${c.history}) — roles \`${c.roles.join(",")}\``);
        for (const p of c.preview) lines.push(`  - ${p.replace(/\n/g, " ")}`);
        lines.push("");
      }
      return res;
    },
    write(file) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, redact(lines.join("\n")) + "\n");
      console.log("Evidence written to", file);
    },
  };
}
