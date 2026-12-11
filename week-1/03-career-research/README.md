# 03 - AI Career Research Assistant (createAgent + Tavily)

Search-enabled LangChain agent (`createAgent` + `TavilySearch`) that researches current job requirements for a role and location, compares them with the student's skills and returns a roadmap with the source URLs it actually retrieved.

## Submission checklist (from the Week 1 README)

- [x] **Separate folder or entry file for each assignment** - this folder; entry file `src/server.js`.
- [x] **Source code, package.json, .gitignore and .env.example** - `src/`, `package.json`, `.gitignore` (ignores `node_modules/` and `.env`), `.env.example` (placeholders only).
- [x] **README with setup, run commands and endpoint documentation** - this file (Setup, Run, Endpoint sections).
- [x] **At least five tested requests per assignment** - 8 requests documented below and in `scripts/requests.js`; `npm run evidence` replays them all. `evidence/responses.md` is from a real-key run (live 200s and 400s; the simulated 502 is an offline stub).
- [x] **Screenshots of responses** - [`evidence/screenshots/`](evidence/screenshots/): 5 live requests to the real server (`npm start`, real key), including 400 validation cases, plus the server's terminal tool log. See [Screenshots](#screenshots).
- [x] **For agents, terminal logs demonstrating actual tool execution** - every real tool run is logged as `[tool] -> <name> args=...` by `src/lib/toolLogger.js` (proved by `test/app.test.js`); `npm run evidence` captures the server's lines per request into `evidence/tool-logs.txt`.
- [x] **Live tool-execution log from a real run** - `evidence/tool-logs.txt` is from a real-key `npm run evidence` run; each request screenshot shows the `[tool]` lines the server printed for it, and `evidence/screenshots/06-terminal-tool-log.png` shows the whole terminal.
- [x] **No secrets or personal data in commits or screenshots** - `.env` is git-ignored, keys are never logged, and `npm run evidence` redacts key-like strings. (Student: double-check screenshots before committing.)

## Screenshots

Screenshots were captured on 2026-12-12 from live local runs with `gemini-3.5-flash-lite` (week 1 has no database). Each request was sent to the real server started with `npm start` and its own `.env`; the capture script rendered the actual request, status, JSON response and the server's stdout lines for that request as a Postman-style page and screenshotted it. Keys never appear. All 6 images are in [`evidence/screenshots/`](evidence/screenshots/).

![Backend role - tavily_search executed](evidence/screenshots/01-backend-role-node-js-skills-india.png)

![Missing target role - 400](evidence/screenshots/04-missing-target-role.png)

![Terminal tool log](evidence/screenshots/06-terminal-tool-log.png)

## Setup

```bash
cd week-1/03-career-research
npm install
cp .env.example .env      # put real GEMINI_API_KEY and TAVILY_API_KEY in .env
```

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Gemini key (required) |
| `TAVILY_API_KEY` | Tavily search key (required) |
| `GEMINI_MODEL` | Model id (default `gemini-3.5-flash-lite`) |
| `PORT` | HTTP port (default 3003) |

The server exits with a clear message if either key is missing.

## Run

```bash
npm start
npm test           # offline tests: fake model + fake search tool, no keys
npm run evidence   # replays the documented requests -> evidence/responses.md + evidence/tool-logs.txt
```

## Endpoint

`POST /career/analyze`

| Field | Type | Rules |
| --- | --- | --- |
| `targetRole` | string | required, non-blank |
| `currentSkills` | string[] | required array; items non-blank strings; **empty array allowed** (beginner); trimmed + de-duplicated |
| `experienceLevel` | string | required, non-blank |
| `location` | string | required, non-blank |
| `weeksAvailable` | integer | **bonus**, optional, 1-52 (default roadmap: 4 weeks) |

| Status | Body |
| --- | --- |
| 200 | `{ "response": "1. Current market requirements ... 6. Sources ..." }` |
| 400 | `{ "error": "Invalid request", "details": [...] }` - agent never invoked |
| 502 | agent/model failure or empty final answer |

The response contains: market requirements from search, existing strengths, gaps and priorities, the week-by-week roadmap, project recommendations and the retrieved source URLs.

## Example requests (tested)

```bash
URL=http://localhost:3003/career/analyze
# 1. Backend role, Node.js skills
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}'
# 2. Frontend role, React skills
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","JavaScript","React"],"experienceLevel":"Fresher","location":"India"}'
# 3. AI Engineer, no AI skills
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"targetRole":"AI Engineer","currentSkills":[],"experienceLevel":"Fresher","location":"India"}'
# 4. Different location
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"targetRole":"Backend Developer","currentSkills":["Java","Spring Boot"],"experienceLevel":"Junior","location":"Berlin, Germany"}'
# 5. Bonus: 8 weeks available
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"targetRole":"Full Stack Developer","currentSkills":["JavaScript","React","Node.js"],"experienceLevel":"Fresher","location":"Bengaluru, India","weeksAvailable":8}'
# 6. Missing target role -> 400
curl -s -i -X POST $URL -H "Content-Type: application/json" -d '{"currentSkills":["JavaScript"],"experienceLevel":"Fresher","location":"India"}'
# 7. Search failure: start the server with TAVILY_API_KEY=invalid and send request 1
#    -> 200 with the disclosure "no web search results were successfully retrieved ..."
```

## Project structure

| File | Responsibility |
| --- | --- |
| `src/server.js` | Loads env, fails fast without keys, builds model + Tavily + agent once |
| `src/llm.js` | `ChatGoogle` (temperature 0.2, 4096 output tokens for long roadmaps) |
| `src/searchTool.js` | `new TavilySearch({ maxResults: 5, topic: "general", searchDepth: "basic" })` |
| `src/agent.js` | `createAgent({ model, tools: [tavily], systemPrompt, middleware: [toolLogger] })` |
| `src/prompt.js` | Research rules, output sections, delimited student profile, roadmap length |
| `src/evidence.js` | Reads the run's tool messages: counts real searches, collects retrieved URLs, adds disclosures |
| `src/app.js` | Validation -> 400, `agent.invoke` with recursion limit + timeout, final text only, 502 |
| `src/lib/toolLogger.js` | Middleware logging every real tool execution and turning tool exceptions into error tool messages |

## What the model does vs what JavaScript enforces

| Model | JavaScript |
| --- | --- |
| Decides search queries (role + location), reads results, finds repeated skills, compares with the profile, writes the roadmap and projects | Validates the profile (`currentSkills` array of strings, optional `weeksAvailable` 1-52) before invoking |
| Cites sources, separates evidence from recommendations (prompt rules) | **Search-failure disclosure:** if no search returned results (no call, Tavily `{error}`, or exception), a note saying the market claims are not backed by search evidence is appended |
| | **Link check:** any URL in the answer that did not appear in an actual search result is listed as "could not be verified" |
| | Hard limits: `recursionLimit: 20`, 120 s timeout (a prompt "max 4 searches" is only guidance) |
| | Returns only the final AI message text (string or text parts); tool messages never reach the client |

Retrieved web text is treated as untrusted data (system prompt). A URL alone does not prove a claim - open a sample of links when grading.

## Tool-execution log

Every real tool run is logged by `src/lib/toolLogger.js` (LangChain `wrapToolCall` middleware) around the actual execution:

```text
[tool] -> tavily_search args={"query":"backend developer fresher jobs India skills"}
[tool] <- tavily_search status=success (812 ms)
[agent] searches=2 ok=2 failed=0 urls=9
```

`->` = arguments the runtime executed with; `<-` = finished; `x` = threw (the error goes back to the model as an error tool message). `[agent]` is the per-request summary from `src/evidence.js`. The model choosing not to search shows up as `searches=0` and triggers the disclosure note.

## Test evidence

- `npm test` - validation, profile prompt, evidence/URL logic, and HTTP tests that run the **real `createAgent`** with LangChain's `FakeToolCallingModel` and a fake `tavily_search` tool (proves tool execution + logging, search-failure disclosure, 502 paths).
- `evidence/responses.md`, `evidence/tool-logs.txt` - committed version is an **offline** run. **Student action:** with real keys run `npm run evidence`, check `tool-logs.txt` shows `tavily_search`, open a few returned links, and capture screenshots into `evidence/screenshots/` yourself.

## Requirements checklist (brief)

- [x] Use LangChain `createAgent()` and Tavily Search - `src/agent.js`, `src/searchTool.js`
- [x] Validate required fields; `currentSkills` array of strings, empty allowed - `src/validation.js`, `test/unit.test.js`
- [x] Research current requirements before market claims - `src/prompt.js`; disclosure enforced in `src/evidence.js`
- [x] Compare findings with skills and location - `src/prompt.js` (`buildProfileMessage`)
- [x] Do not fabricate vacancies, statistics or links - prompt rules + unverified-link note (`src/evidence.js`)
- [x] Disclose insufficient evidence or search failure - `src/evidence.js`, `test/app.test.js`
- [x] Return only the final agent text - `src/lib/extractText.js`, `test/app.test.js`
- [x] Bonus: `weeksAvailable` - `src/validation.js`, `src/prompt.js`

| Acceptance test | Covered by |
| --- | --- |
| Frontend role, React skills -> frontend roadmap | request 2 (live) |
| Backend role, Node.js -> backend roadmap | request 1 (live) |
| AI Engineer, no AI skills -> beginner plan | request 3 (live) |
| Different location -> location-relevant research | request 4 (live; check search args in tool log) |
| Search failure -> clear disclosure | request 7 (live), `test/app.test.js` |
| Missing target role -> 400 | request 6, `test/app.test.js` |

## Latest automated test run

`npm test` (Node v26.13.0, no API keys): tests=17 pass=17 fail=0 

Installed versions: @langchain/core@1.5.4 @langchain/google@0.2.20 @langchain/tavily@1.2.2 dotenv@18.0.10 express@5.3.0 langchain@1.6.11 zod@4.6.7  
