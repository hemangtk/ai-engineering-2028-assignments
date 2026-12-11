# AI Engineering - Week 1 Assignments

Six independent Express backends, each in its own folder with its own `package.json`, `.env.example`, `.gitignore`, tests and README.

| # | Folder | Endpoint | Primary concept | Keys |
| --- | --- | --- | --- | --- |
| 01 | [01-customer-support](01-customer-support/) | `POST /support/reply` | Native Gemini SDK (`@google/genai`) | Gemini |
| 02 | [02-interview-evaluator](02-interview-evaluator/) | `POST /interview/evaluate` | LangChain `ChatGoogle` + `llm.invoke()` | Gemini |
| 03 | [03-career-research](03-career-research/) | `POST /career/analyze` | `createAgent` + Tavily search | Gemini + Tavily |
| 04 | [04-university-helpdesk](04-university-helpdesk/) | `POST /helpdesk/chat` | One custom tool (`tool()` + Zod) | Gemini |
| 05 | [05-expense-assistant](05-expense-assistant/) | `POST /expenses/chat` | Multiple custom tools, JS arithmetic, gated write | Gemini |
| 06 | [06-shopping-advisor](06-shopping-advisor/) | `POST /shopping/chat` | Internal tools + Tavily in one agent | Gemini + Tavily |

## Quick start (any assignment)

```bash
cd week-1/0X-name
npm install
cp .env.example .env    # add real keys; never commit .env
npm test                # offline tests, no keys needed
npm start               # refuses to start (clear message) if a required key is missing
npm run evidence        # replays the documented requests -> evidence/responses.md (+ tool-logs.txt for agents)
```

Dependency versions match the class code (`studyPlanner/`, `agents/`): `@google/genai ^3.6.0`, `@langchain/google ^0.2.17`, `@langchain/core ^1.5.1`, `@langchain/tavily ^1.2.1`, `langchain ^1.6.8`, `express ^5.3.0`, `dotenv ^18.0.10`, `zod ^4.6.7`. Default model: `gemini-3.5-flash-lite` (override with `GEMINI_MODEL`).

## Shared conventions

- Validation first: invalid input -> **400** before any model or agent call.
- Upstream failure or empty answer -> **502**; success -> **200** `{ "response": "<text>" }`.
- User text is delimited and treated as data (prompt-injection resistance); search results are untrusted.
- Agents return only the final AI message text (string or text parts). Tool messages never reach clients.
- Every real tool execution is logged as `[tool] -> name args={...}` by `src/lib/toolLogger.js` (LangChain `wrapToolCall` middleware).
- Calculations and filters are deterministic JavaScript; the model chooses tools and explains.
- Apps are built with dependency injection (`createApp({ agent | service })`), so tests run with fakes and need no API keys. Agent tests use the real `createAgent` with LangChain's `FakeToolCallingModel`.

## Submission checklist (Week 1)

- [x] Separate folder or entry file for each assignment - six folders, entry `src/server.js` each.
- [x] Source code, package.json, .gitignore and .env.example - in every folder.
- [x] README with setup, run commands and endpoint documentation - in every folder.
- [x] At least five tested requests per assignment - 8-12 per folder in `scripts/requests.js` / `requests.http`, replayed by `npm run evidence`.
- [x] Screenshots of responses - 5-6 per folder in each `evidence/screenshots/`, from live requests to the real servers (gemini-3.5-flash-lite, real keys), including 400 cases.
- [x] For agents, terminal logs demonstrating actual tool execution - logging middleware + tests; `evidence/tool-logs.txt` per agent folder.
- [x] Live tool logs from a real-key run - `evidence/tool-logs.txt` in 03-06 from a real-key run, plus a terminal screenshot (`06-terminal-tool-log.png`) in each.
- [x] No secrets or personal data in commits - `.env` ignored; evidence output is redacted; screenshots were checked and show no keys or `.env` files.

## Test results (no API keys, Node v26)

| Folder | Tests | Pass | Fail |
| --- | ---: | ---: | ---: |
| 01-customer-support | 18 | 18 | 0 |
| 02-interview-evaluator | 15 | 15 | 0 |
| 03-career-research | 17 | 17 | 0 |
| 04-university-helpdesk | 14 | 14 | 0 |
| 05-expense-assistant | 22 | 22 | 0 |
| 06-shopping-advisor | 21 | 21 | 0 |
