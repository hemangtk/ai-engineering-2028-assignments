/**
 * Submission-evidence runner.
 *
 *   npm run evidence                 -> online if GEMINI_API_KEY (and TAVILY_API_KEY when needed) are set,
 *                                       otherwise offline
 *   npm run evidence -- --offline    -> only deterministic cases (validation 400s + simulated upstream 502)
 *   npm run evidence -- --base-url http://localhost:3001   -> hit an already-running server
 *                                       (tool logs then stay in that server's terminal)
 *
 * Online mode spawns `node src/server.js` on a free port, sends every documented
 * request, and writes:
 *   evidence/responses.md  - request / status / response pairs (secrets redacted)
 *   evidence/tool-logs.txt - (agent assignments) the server's [tool] execution lines per request
 */
import "dotenv/config";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ENDPOINT, TITLE, IS_AGENT, REQUIRED_ENV, REQUESTS, createOfflineApp } from "./requests.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const evidenceDir = path.join(root, "evidence");
const args = process.argv.slice(2);
const baseUrlArg = args.includes("--base-url") ? args[args.indexOf("--base-url") + 1] : undefined;
const missingEnv = REQUIRED_ENV.filter((k) => !process.env[k]?.trim());
const offline = args.includes("--offline") || (!baseUrlArg && missingEnv.length > 0);

// ---------- redaction ----------
const secretValues = ["GEMINI_API_KEY", "TAVILY_API_KEY", "GOOGLE_API_KEY"]
  .map((k) => process.env[k]?.trim())
  .filter((v) => v && v.length >= 8);
export function redact(text) {
  let out = String(text);
  for (const v of secretValues) out = out.split(v).join("[REDACTED]");
  return out
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, "[REDACTED]")
    .replace(/tvly-[0-9A-Za-z_-]{10,}/g, "[REDACTED]")
    .replace(/\b(?:sk|pk|rk)-[0-9A-Za-z_-]{16,}/g, "[REDACTED]")
    .replace(/(api[_-]?key["']?\s*[:=]\s*["']?)[^\s"',&}]+/gi, "$1[REDACTED]")
    .replace(/(Bearer\s+)[0-9A-Za-z._-]{16,}/g, "$1[REDACTED]");
}

// ---------- helpers ----------
function freePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.once("error", reject);
    srv.listen(0, () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function post(baseUrl, body) {
  const started = Date.now();
  try {
    const res = await fetch(baseUrl + ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(180_000),
    });
    const text = await res.text();
    let json;
    try { json = JSON.parse(text); } catch { json = undefined; }
    return { status: res.status, json, text, ms: Date.now() - started };
  } catch (error) {
    return { status: 0, text: `Request failed: ${error.message}`, ms: Date.now() - started };
  }
}

function curlFor(body) {
  const data = typeof body === "string" ? body : JSON.stringify(body);
  return `curl -s -X POST http://localhost:PORT${ENDPOINT} -H "Content-Type: application/json" -d '${data.replace(/'/g, "'\\''")}'`;
}

// ---------- targets ----------
async function startSpawnedServer() {
  const port = await freePort();
  const lines = [];
  const child = spawn(process.execPath, ["src/server.js"], { cwd: root, env: { ...process.env, PORT: String(port) }, stdio: ["ignore", "pipe", "pipe"] });
  const onData = (chunk) => String(chunk).split("\n").filter(Boolean).forEach((l) => lines.push(l));
  child.stdout.on("data", onData);
  child.stderr.on("data", onData);
  const baseUrl = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 100; i++) {
    if (child.exitCode !== null) throw new Error(`Server exited early:\n${redact(lines.join("\n"))}`);
    try { if ((await fetch(baseUrl + "/health")).ok) break; } catch { /* not up yet */ }
    await sleep(100);
  }
  return { baseUrl, lines, stop: () => child.kill() };
}

async function startOfflineServer() {
  const lines = [];
  const logger = { log: (...a) => lines.push(a.join(" ")), info: (...a) => lines.push(a.join(" ")), warn: (...a) => lines.push(a.join(" ")), error: (...a) => lines.push(a.join(" ")) };
  const app = await createOfflineApp(logger);
  const server = await new Promise((r) => { const s = app.listen(0, () => r(s)); });
  return { baseUrl: `http://127.0.0.1:${server.address().port}`, lines, stop: () => server.close() };
}

// ---------- main ----------
const mode = baseUrlArg ? `external server (${baseUrlArg})` : offline ? "OFFLINE (no API keys; model replaced by a stub that always fails)" : "ONLINE (real Gemini" + (REQUIRED_ENV.includes("TAVILY_API_KEY") ? " + Tavily" : "") + ")";
const target = baseUrlArg ? { baseUrl: baseUrlArg, lines: [], stop: () => {} } : offline ? await startOfflineServer() : await startSpawnedServer();

const results = [];
try {
  for (const req of REQUESTS) {
    const runnable = offline ? req.offline === true || req.offline === "only" : req.offline !== "only";
    if (!runnable) {
      results.push({ ...req, skipped: true });
      continue;
    }
    const before = target.lines.length;
    const res = await post(target.baseUrl, req.body);
    await sleep(Number(process.env.EVIDENCE_DELAY_MS ?? 150)); // flush logs; raise to avoid free-tier rate limits
    const logs = target.lines.slice(before);
    results.push({ ...req, res, logs });
    const ok = res.status === req.expectStatus;
    console.log(`${ok ? "PASS" : "CHECK"}  [${res.status}] ${req.name}`);
  }
} finally {
  target.stop();
}

// ---------- write files ----------
await mkdir(evidenceDir, { recursive: true });
const ran = results.filter((r) => !r.skipped);
const md = [
  `# Evidence - ${TITLE}`,
  "",
  `- Generated: ${new Date().toISOString()}`,
  `- Mode: ${mode}`,
  `- Model: ${process.env.GEMINI_MODEL || "(default from src/lib/config.js)"}`,
  `- Endpoint: \`POST ${ENDPOINT}\``,
  `- Requests run: ${ran.length} / ${results.length}; status matched expectation: ${ran.filter((r) => r.res.status === r.expectStatus).length}`,
  offline && missingEnv.length ? `- Missing env for online run: ${missingEnv.join(", ")} -> positive cases skipped. Re-run \`npm run evidence\` with real keys in .env.` : "",
  "",
  "Secrets are redacted automatically. AI wording varies between runs; grade the facts, not the exact text.",
  "",
];
for (const [i, r] of results.entries()) {
  md.push(`## ${i + 1}. ${r.name}`, "");
  if (r.expect) md.push(`**Expected behaviour:** ${r.expect}`, "");
  md.push("```bash", redact(curlFor(r.body)), "```", "");
  if (r.skipped) {
    md.push(`_Not run in this mode (needs real API keys). Expected HTTP ${r.expectStatus}._`, "");
    continue;
  }
  md.push(`**HTTP ${r.res.status}** (expected ${r.expectStatus}) - ${r.res.ms} ms`, "", "```json", redact(r.res.json ? JSON.stringify(r.res.json, null, 2) : r.res.text), "```", "");
  if (IS_AGENT) {
    const toolLines = r.logs.filter((l) => l.includes("[tool]"));
    md.push("Tool executions logged by the server:", "", "```text", redact(toolLines.length ? toolLines.join("\n") : "(no tool executed)"), "```", "");
  }
}
await writeFile(path.join(evidenceDir, "responses.md"), md.filter((l) => l !== undefined).join("\n"));

if (IS_AGENT) {
  const txt = [`# Tool execution log - ${TITLE}`, `# Generated ${new Date().toISOString()} - mode: ${mode}`, ""];
  for (const r of ran) {
    txt.push(`=== ${r.name} -> HTTP ${r.res.status}`);
    const lines = r.logs.filter((l) => l.includes("[tool]") || l.includes("[agent]") || l.includes("failed"));
    txt.push(...(lines.length ? lines : ["(no tool executed)"]), "");
  }
  await writeFile(path.join(evidenceDir, "tool-logs.txt"), redact(txt.join("\n")));
}
console.log(`\nWrote ${path.relative(root, path.join(evidenceDir, "responses.md"))}${IS_AGENT ? " and evidence/tool-logs.txt" : ""} (${mode})`);
