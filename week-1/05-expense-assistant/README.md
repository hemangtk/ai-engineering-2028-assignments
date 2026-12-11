# 05 - AI Smart Expense Assistant (multiple custom tools)

LangChain agent with four independent, read-only expense tools (plus a bonus, authorization-gated `add_expense`). **All arithmetic is done in JavaScript**; Gemini only chooses tools and explains the results.

## Submission checklist (from the Week 1 README)

- [x] **Separate folder or entry file for each assignment** - this folder; entry file `src/server.js`.
- [x] **Source code, package.json, .gitignore and .env.example** - `src/`, `package.json`, `.gitignore` (ignores `node_modules/` and `.env`), `.env.example` (placeholders only).
- [x] **README with setup, run commands and endpoint documentation** - this file (Setup, Run, Endpoint sections).
- [x] **At least five tested requests per assignment** - 12 requests documented below and in `scripts/requests.js`; `npm run evidence` replays them all. `evidence/responses.md` is from a real-key run (live 200s and 400s; the simulated 502 is an offline stub).
- [x] **Screenshots of responses** - [`evidence/screenshots/`](evidence/screenshots/): 5 live requests to the real server (`npm start`, real key), including 400 validation cases, plus the server's terminal tool log. See [Screenshots](#screenshots).
- [x] **For agents, terminal logs demonstrating actual tool execution** - every real tool run is logged as `[tool] -> <name> args=...` by `src/lib/toolLogger.js` (proved by `test/app.test.js`); `npm run evidence` captures the server's lines per request into `evidence/tool-logs.txt`.
- [x] **Live tool-execution log from a real run** - `evidence/tool-logs.txt` is from a real-key `npm run evidence` run; each request screenshot shows the `[tool]` lines the server printed for it, and `evidence/screenshots/06-terminal-tool-log.png` shows the whole terminal.
- [x] **No secrets or personal data in commits or screenshots** - `.env` is git-ignored, keys are never logged, and `npm run evidence` redacts key-like strings. (Student: double-check screenshots before committing.)

## Screenshots

Screenshots were captured on 2026-12-12 from live local runs with `gemini-3.5-flash-lite` (week 1 has no database). Each request was sent to the real server started with `npm start` and its own `.env`; the capture script rendered the actual request, status, JSON response and the server's stdout lines for that request as a Postman-style page and screenshotted it. Keys never appear. All 6 images are in [`evidence/screenshots/`](evidence/screenshots/).

![Combined question - two tools](evidence/screenshots/03-combined-highest-remaining.png)

![Empty prompt - 400](evidence/screenshots/05-empty-prompt.png)

![Terminal tool log](evidence/screenshots/06-terminal-tool-log.png)

## Setup

```bash
cd week-1/05-expense-assistant
npm install
cp .env.example .env      # put your real GEMINI_API_KEY in .env
npm run try-tools         # call every tool directly (no AI, no key)
```

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Gemini key (required) |
| `GEMINI_MODEL` | Model id (default `gemini-3.5-flash-lite`) |
| `PORT` | HTTP port (default 3005) |

## Run

```bash
npm start
npm test
npm run evidence   # -> evidence/responses.md + evidence/tool-logs.txt
```

## Endpoint

`POST /expenses/chat`

| Field | Type | Rules |
| --- | --- | --- |
| `prompt` | string | required, non-blank, max 1000 |
| `confirmAddExpense` | boolean | optional (bonus). Only `true` lets `add_expense` write. Non-boolean -> 400 |

| Status | Body |
| --- | --- |
| 200 | `{ "response": "<final answer text>" }` |
| 400 | `{ "error": "Invalid request", "details": [...] }` - agent never invoked |
| 502 | agent/model failure or empty final answer |

## Tools

| Tool | Input (Zod) | Output (computed in JS) |
| --- | --- | --- |
| `get_total_expenses` | `{}` | `{ total: 13500, formatted: "INR 13,500", expenseCount }` |
| `get_category_expenses` | `{ category: string }` | `{ found: true, total, ... }` or `{ found: false, availableCategories }` |
| `get_expense_breakdown` | `{}` | categories sorted by total (amounts accumulated, not counted), share %, `highestCategories` (array, ties honest) |
| `get_budget_status` | `{ proposedAmount?: number > 0 }` | `{ budget: 20000, totalSpent: 13500, remaining: 6500, ... }` + `proposedPurchase: { remainingAfter, withinBudget, exceedsBy }` |
| `add_expense` (bonus) | `{ category: string, amount: number > 0 }` | writes **only** if the request had `confirmAddExpense: true`; max one write per request |

Reference values (verified in `test/calculations.test.js`): food 2,200 - travel 1,800 - shopping 5,500 - entertainment 2,200 - utilities 1,800 - **total 13,500 - remaining 6,500**. "Another INR 8,000" -> `exceedsBy: 1500`.

## Example requests (tested)

```bash
URL=http://localhost:3005/expenses/chat
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"How much have I spent?"}'                    # INR 13,500
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"How much did I spend on food?"}'             # INR 2,200
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"Which category is highest?"}'                # Shopping
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"How much budget remains?"}'                  # INR 6,500
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"Can I spend another INR 8,000?"}'            # exceeds by INR 1,500
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"How can I reduce expenses?"}'                # grounded in breakdown
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"How much did I spend on rent?"}'             # no recorded category
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"Add a food expense of INR 300."}'            # NOT added (no authorization)
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"Add a food expense of INR 300.","confirmAddExpense":true}'  # added (in memory)
curl -s -i -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"  "}'                                     # 400
```

Note: after an authorized `add_expense`, totals change until the server restarts (data is in memory only and resets on restart).

## Project structure

| File | Responsibility |
| --- | --- |
| `src/data.js` | Frozen starter expenses, budget 20,000, currency INR |
| `src/calculations.js` | Pure functions using `filter` / `reduce` / grouping; never mutate input |
| `src/expenseStore.js` | In-memory copy of the data (`list()` snapshots, `add()` for the bonus); resets on restart |
| `src/tools.js` | Five `tool()` definitions with Zod schemas around an injected store |
| `src/agent.js` | One `createAgent` with all tools, a `contextSchema` for per-request authorization, logging middleware |
| `src/prompt.js` | Evidence rules (numbers only from tools), advice rules, write rules |
| `src/app.js` | Validation -> 400; passes `{ authorization }` as runtime context; final text only; 502 |

## What the model does vs what JavaScript enforces

| Model | JavaScript |
| --- | --- |
| Picks tools (several for combined questions), passes `proposedAmount`, phrases the answer, gives suggestions based on the breakdown | Every total, category sum, breakdown, remaining balance and over-budget amount |
| Tells the user to resend with `confirmAddExpense: true` when a write is refused | **Authorization for writes**: `add_expense` reads `config.context.authorization` set by the HTTP layer from the request body - the model cannot grant itself permission. One write per request. Positive finite amounts (Zod) |
| | Unknown categories -> consistent `found: false`; starter data frozen; request validation; final-text extraction; 502 |

## Tool-execution log

```text
[tool] -> get_expense_breakdown args={}
[tool] <- get_expense_breakdown status=success (0 ms)
[tool] -> get_budget_status args={"proposedAmount":8000}
[tool] <- get_budget_status status=success (0 ms)
```

From `src/lib/toolLogger.js` (`wrapToolCall` middleware around the real execution). `x` lines show failures (e.g. Zod rejecting a negative amount), which are returned to the model as error tool messages.

## Test evidence

- `npm test` - reference table, highest category, budget, 8,000 -> 1,500, empty data, over-budget, no mutation; `tool.invoke` incl. Zod failures; `add_expense` authorization (refused / allowed / one write per request); real `createAgent` + `FakeToolCallingModel` multi-tool runs over HTTP, proving the request flag reaches the tool; 400/502.
- `evidence/` - committed version is an **offline** run. **Student action:** with a real key run `npm run evidence` (note: it runs the add-expense cases last), check `evidence/tool-logs.txt`, then capture screenshots into `evidence/screenshots/` yourself.

## Requirements checklist (brief)

- [x] Four independent custom tools with Zod schemas - `src/tools.js`
- [x] JavaScript calculations, not LLM arithmetic - `src/calculations.js`, `test/calculations.test.js`
- [x] All tools registered with one agent - `src/agent.js`
- [x] Multiple tool calls for combined questions - `test/app.test.js`
- [x] Unknown categories handled; suggestions grounded in data - `getCategoryExpenses`, `src/prompt.js`
- [x] Only final natural-language text returned - `src/app.js`, `test/app.test.js`
- [x] Bonus: `add_expense` with positive amount validation and explicit authorization enforced in code; resets on restart - `src/tools.js`, `test/tools.test.js`

| Acceptance test | Covered by |
| --- | --- |
| How much have I spent? -> 13,500 | request 1 (live), `test/calculations.test.js` |
| Food -> 2,200 | request 2, `test/calculations.test.js` |
| Highest -> Shopping | request 3, `test/calculations.test.js` |
| Budget remaining -> 6,500 | request 4, `test/calculations.test.js` |
| Another 8,000 -> exceeds by 1,500 | request 5, `test/calculations.test.js`, `test/app.test.js` |
| Reduce expenses -> grounded suggestions | request 6 (live) |
| Rent -> no recorded category | request 7, `test/calculations.test.js` |

## Latest automated test run

`npm test` (Node v26.13.0, no API keys): tests=22 pass=22 fail=0 

Installed versions: @langchain/core@1.5.4 @langchain/google@0.2.20 dotenv@18.0.10 express@5.3.0 langchain@1.6.11 zod@4.6.7  
