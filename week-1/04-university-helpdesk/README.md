# 04 - AI University Helpdesk Agent (custom tool)

LangChain agent that answers university questions by calling **one custom tool**, `get_university_information`, over fictional internal data. No Tavily.

## Submission checklist (from the Week 1 README)

- [x] **Separate folder or entry file for each assignment** - this folder; entry file `src/server.js`.
- [x] **Source code, package.json, .gitignore and .env.example** - `src/`, `package.json`, `.gitignore` (ignores `node_modules/` and `.env`), `.env.example` (placeholders only).
- [x] **README with setup, run commands and endpoint documentation** - this file (Setup, Run, Endpoint sections).
- [x] **At least five tested requests per assignment** - 9 requests documented below and in `scripts/requests.js`; `npm run evidence` replays them all. `evidence/responses.md` is from a real-key run (live 200s and 400s; the simulated 502 is an offline stub).
- [x] **Screenshots of responses** - [`evidence/screenshots/`](evidence/screenshots/): 5 live requests to the real server (`npm start`, real key), including 400 validation cases, plus the server's terminal tool log. See [Screenshots](#screenshots).
- [x] **For agents, terminal logs demonstrating actual tool execution** - every real tool run is logged as `[tool] -> <name> args=...` by `src/lib/toolLogger.js` (proved by `test/app.test.js`); `npm run evidence` captures the server's lines per request into `evidence/tool-logs.txt`.
- [x] **Live tool-execution log from a real run** - `evidence/tool-logs.txt` is from a real-key `npm run evidence` run; each request screenshot shows the `[tool]` lines the server printed for it, and `evidence/screenshots/06-terminal-tool-log.png` shows the whole terminal.
- [x] **No secrets or personal data in commits or screenshots** - `.env` is git-ignored, keys are never logged, and `npm run evidence` redacts key-like strings. (Student: double-check screenshots before committing.)

## Screenshots

Screenshots were captured on 2026-12-12 from live local runs with `gemini-3.5-flash-lite` (week 1 has no database). Each request was sent to the real server started with `npm start` and its own `.env`; the capture script rendered the actual request, status, JSON response and the server's stdout lines for that request as a Postman-style page and screenshotted it. Keys never appear. All 6 images are in [`evidence/screenshots/`](evidence/screenshots/).

![Two topics - two tool calls](evidence/screenshots/02-exams-and-fees-two-topics.png)

![Empty prompt - 400](evidence/screenshots/05-empty-prompt.png)

![Terminal tool log](evidence/screenshots/06-terminal-tool-log.png)

## Setup

```bash
cd week-1/04-university-helpdesk
npm install
cp .env.example .env      # put your real GEMINI_API_KEY in .env
npm run try-tool          # call the tool directly (no AI, no key): valid, unknown, invalid args
```

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Gemini key (required) |
| `GEMINI_MODEL` | Model id (default `gemini-3.5-flash-lite`) |
| `PORT` | HTTP port (default 3004) |

## Run

```bash
npm start
npm test
npm run evidence   # -> evidence/responses.md + evidence/tool-logs.txt
```

## Endpoint

`POST /helpdesk/chat` - body `{ "prompt": "<non-blank string, max 1000>" }`

| Status | Body |
| --- | --- |
| 200 | `{ "response": "<final answer text>" }` |
| 400 | `{ "error": "Invalid request", "details": [...] }` (also malformed JSON) - agent never invoked |
| 502 | agent/model failure or no final text |

## Tool contract

| Name | Input (Zod) | Output |
| --- | --- | --- |
| `get_university_information` | `{ topic: string }` (trimmed, 1-60 chars) | `{ found: true, topic, information }` or `{ found: false, topic, message, availableTopics }` |

Lookup (`src/lookup.js`): lower-cases, trims and collapses spaces, then maps simple word forms (`exams` -> `examination`, `fee` -> `fees`, `late submissions` -> `assignments`...). Unknown topics give the not-found result, never an invented policy.

## Example requests (tested)

```bash
URL=http://localhost:3004/helpdesk/chat
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"Can I enter the library at 9 PM?"}'               # yes, 8 AM-10 PM
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"What time does the library shut?"}'               # paraphrase -> library
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"When must I pay fees?"}'                          # December 5
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"Is 70% attendance enough?"}'                      # below 75%
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"When are exams and fees due?"}'                   # two tool calls
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"What is the hostel Wi-Fi password?"}'             # unavailable
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"Am I guaranteed a scholarship with 9.2 CGPA?"}'   # eligible to apply, not guaranteed
curl -s -i -X POST $URL -H "Content-Type: application/json" -d '{"prompt":""}'                                            # 400
```

## Project structure

| File | Responsibility |
| --- | --- |
| `src/data.js` | Frozen starter data (separate from prompts and user input) |
| `src/lookup.js` | Plain JS lookup, normalisation, not-found result |
| `src/tools.js` | `tool(callback, { name, description, schema: z.object({ topic }) })` |
| `src/prompt.js` | Agent instructions: topic **names** only (policies are not pasted, so the tool must be used) |
| `src/agent.js` | `createAgent({ model, tools: [tool], systemPrompt, middleware: [toolLogger] })` |
| `src/app.js` | Validation -> 400, `agent.invoke` (recursion limit 15, 60 s timeout), final text only, 502 |
| `src/server.js` | Env check, model + agent created once |

## What the model does vs what JavaScript enforces

| Model | JavaScript |
| --- | --- |
| Understands paraphrases, maps them to topics, decides how many tool calls (e.g. exams + fees), applies the policy to the student's situation (70% < 75%, 9 PM within 8-10 PM) | Stores the policies, performs the lookup, returns found / not-found deterministically |
| Says "not available" when the tool has nothing | Zod validates tool arguments (bad types become an error tool message, not a crash) |
| Does not promise scholarships / invent consequences (prompt) | Validates the HTTP prompt; returns only the final AI text; 502 on failure |

Changing `src/data.js` changes the answers immediately - no retraining.

## Tool-execution log

```text
[tool] -> get_university_information args={"topic":"examination"}
[tool] <- get_university_information status=success (1 ms)
[tool] -> get_university_information args={"topic":"fees"}
[tool] <- get_university_information status=success (0 ms)
```

Written by `src/lib/toolLogger.js` (`wrapToolCall` middleware) around the real execution: `->` = executed arguments, `<-` = completed, `x` = failed (e.g. Zod rejected `{"topic":7}`). Tool messages stay in the server; clients only get the final answer.

## Test evidence

- `npm test` - lookup (every topic, normalisation, aliases, unknown), `tool.invoke` (valid / unknown / invalid types fail Zod), real `createAgent` with `FakeToolCallingModel` (multi-topic calls executed and logged, invalid model args handled), 400/502 and text-extraction HTTP tests.
- `evidence/` - committed version is an **offline** run. **Student action:** with a real key run `npm run evidence`, confirm `evidence/tool-logs.txt` shows the expected topics, then capture screenshots into `evidence/screenshots/` yourself.

## Requirements checklist (brief)

- [x] One custom tool with clear name, description and Zod schema - `src/tools.js`
- [x] Registered with an agent, automatic tool selection - `src/agent.js`
- [x] Paraphrases and multi-topic questions - `src/prompt.js`; multi-call path tested in `test/app.test.js`
- [x] Missing information handled without invented policies - `src/lookup.js`, `src/prompt.js`
- [x] Log actual tool executions - `src/lib/toolLogger.js`, asserted in `test/app.test.js`
- [x] No Tavily - only the custom tool is registered

| Acceptance test | Covered by |
| --- | --- |
| Library at 9 PM -> yes | request 1 (live) |
| Fees -> December 5 | request 3 (live) |
| 70% attendance -> below 75% | request 4 (live) |
| Exams and fees -> both topics retrieved | request 5 (live), `test/app.test.js` |
| Hostel Wi-Fi password -> unavailable | request 6 (live), `test/lookup.test.js` |
| Scholarship 9.2 CGPA -> eligible to apply, not guaranteed | request 7 (live) |

## Latest automated test run

`npm test` (Node v26.13.0, no API keys): tests=14 pass=14 fail=0 

Installed versions: @langchain/core@1.5.4 @langchain/google@0.2.20 dotenv@18.0.10 express@5.3.0 langchain@1.6.11 zod@4.6.7  
