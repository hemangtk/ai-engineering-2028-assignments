# 06 - AI Shopping Advisor and Market Comparison Agent

One LangChain agent combining **internal catalogue tools** (deterministic JS) with **Tavily web search** for external price comparisons.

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

![Catalogue + Tavily comparison](evidence/screenshots/03-compare-asus-vivobook-with-online-prices.png)

![Empty prompt - 400](evidence/screenshots/05-empty-prompt.png)

![Terminal tool log](evidence/screenshots/06-terminal-tool-log.png)

## Setup

```bash
cd week-1/06-shopping-advisor
npm install
cp .env.example .env      # put real GEMINI_API_KEY and TAVILY_API_KEY in .env
npm run try-tools         # call the custom tools directly (no AI, no keys)
```

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Gemini key (required) |
| `TAVILY_API_KEY` | Tavily key (required) |
| `GEMINI_MODEL` | Model id (default `gemini-3.5-flash-lite`) |
| `PORT` | HTTP port (default 3006) |

## Run

```bash
npm start
npm test
npm run evidence   # -> evidence/responses.md + evidence/tool-logs.txt
```

## Endpoint

`POST /shopping/chat` - body `{ "prompt": "<non-blank string, max 1000>" }`

| Status | Body |
| --- | --- |
| 200 | `{ "response": "<final answer text>" }` |
| 400 | `{ "error": "Invalid request", "details": [...] }` - agent never invoked |
| 502 | agent/model failure or empty final answer |

## Tools

| Tool | Type | Input (Zod) | Responsibility |
| --- | --- | --- | --- |
| `search_product` | custom | `productName: string` | Exact (normalised) then partial name match; price, RAM, stock, `purchasable` |
| `filter_products` | custom | `category: string`, `maxPrice?: number >= 0` (**inclusive**), `minRamGB?: positive int`, `inStockOnly?: boolean` | Category/budget/RAM filter; returns stock for every match |
| `check_stock` | custom | `productName: string` | Stock count, in/out of stock |
| `calculate_combined_price` | custom (bonus) | `items: [{ productName, quantity? }]`, `budget?` | Exact bundle total, within budget / exceeds by, stock issues |
| `tavily_search` | external | query | External prices/specs - only for market research or comparisons |

Business rules (`src/catalog.js`): RAM parsed from `"16GB"` to 16; products **without** RAM (accessories) are excluded when `minRamGB` is set; `price <= maxPrice`; out-of-stock items carry `purchasable: false` and `availability: "out of stock - NOT available to purchase now"`; `laptops` -> `laptop`, `accessory` -> `accessories`.

## Example requests (tested)

```bash
URL=http://localhost:3006/shopping/chat
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"What is the price of the MacBook Air?"}'                       # INR 90,000, internal only
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"Which laptops are under or equal to INR 60,000?"}'             # Lenovo, ASUS, Dell (out of stock)
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"Is the Dell Inspiron available?"}'                             # out of stock
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"Recommend an available 16GB laptop within INR 60,000"}'        # ASUS Vivobook
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"Compare the ASUS Vivobook in your store with current online prices."}'  # internal + Tavily
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"I need a laptop plus a mouse and keyboard, total within INR 60,000."}'  # bundle
curl -s -X POST $URL -H "Content-Type: application/json" -d '{"prompt":"What is an operating system?"}'                                 # direct answer, no tools
curl -s -i -X POST $URL -H "Content-Type: application/json" -d '{"prompt":""}'                                                          # 400
```

## Project structure

| File | Responsibility |
| --- | --- |
| `src/data.js` | Frozen fictional catalogue (INR) |
| `src/catalog.js` | Name lookup, RAM parsing, filters, stock, bundle arithmetic |
| `src/tools.js` | Four custom `tool()` definitions with Zod schemas |
| `src/searchTool.js` | `TavilySearch({ maxResults: 5, topic: "general" })` |
| `src/agent.js` | One `createAgent` with all five tools + logging middleware |
| `src/prompt.js` | Evidence source per claim type, stock rules, currency, link rules, like-for-like caveat |
| `src/evidence.js` | Flags links in the answer that no search returned |
| `src/app.js` | Validation -> 400, `agent.invoke` (recursion limit 25, 120 s timeout), final text, 502 |

## What the model does vs what JavaScript enforces

| Model | JavaScript |
| --- | --- |
| Understands the request, picks tools (internal vs web), coordinates multiple calls, recommends and explains | Filtering (category, inclusive budget, RAM parsing), stock status, bundle totals and budget check |
| Separates store facts / external findings / recommendation; cites retrieved URLs; flags non-identical variants | Marks out-of-stock items `purchasable: false` in every tool result so they cannot be mistaken for available stock |
| Avoids web search for routine store questions | Zod argument validation (non-negative finite budgets, positive integer RAM); unknown/ambiguous products rejected in bundles |
| | Unretrieved links in the answer are flagged; only final AI text returned; 400/502 handling |

## Tool-execution log

```text
[tool] -> filter_products args={"category":"laptop","maxPrice":60000,"minRamGB":16}
[tool] <- filter_products status=success (0 ms)
[tool] -> search_product args={"productName":"ASUS Vivobook"}
[tool] -> tavily_search args={"query":"ASUS Vivobook 16GB price India"}
[tool] <- tavily_search status=success (930 ms)
```

From `src/lib/toolLogger.js` (`wrapToolCall` middleware around each real execution, custom and Tavily alike). Use it to confirm internal-only questions do **not** call `tavily_search`.

## Test evidence

- `npm test` - catalogue rules (inclusive max price, `"16GB"` parsing, accessories excluded by RAM filter, zero stock, unknown items, bundle maths), `tool.invoke` with invalid args failing Zod, real `createAgent` + `FakeToolCallingModel` runs (internal query does not search; comparison runs both; bundle flow), link flagging, 400/502.
- `evidence/` - committed version is an **offline** run. **Student action:** with real keys run `npm run evidence`, check `evidence/tool-logs.txt` (no `tavily_search` for internal questions), open the external links, and capture screenshots into `evidence/screenshots/` yourself.

## Requirements checklist (brief)

- [x] Three independent custom tools with Zod schemas (+ bonus tool) - `src/tools.js`
- [x] Custom tools and Tavily registered with one agent - `src/agent.js`
- [x] Category, budget and RAM filters in JS; maxPrice inclusive - `src/catalog.js`, `test/catalog.test.js`
- [x] Out-of-stock products never presented as purchasable - `purchasable` flag + `src/prompt.js`
- [x] External search only for market research / comparisons - `src/prompt.js`, `test/app.test.js`
- [x] Store vs external prices distinguished, real retrieved links - `src/prompt.js`, `src/evidence.js`
- [x] No exact like-for-like claims without identifiers - `src/prompt.js`
- [x] Multiple calls; final text only - `test/app.test.js`
- [x] Bonus: combined price + budget tool - `calculate_combined_price`

| Acceptance test | Covered by |
| --- | --- |
| Price of MacBook Air -> INR 90,000 internal | request 1, `test/catalog.test.js` |
| Laptops <= 60,000 -> Lenovo, ASUS, Dell + stock | request 2, `test/catalog.test.js` |
| Dell Inspiron available? -> out of stock | request 3, `test/catalog.test.js` |
| Available 16GB within 60,000 -> ASUS Vivobook | request 4, `test/catalog.test.js`, `test/app.test.js` |
| Compare ASUS online -> internal + Tavily, uncertainty disclosed | request 5 (live), `test/app.test.js` |
| Laptop + accessories within 60,000 -> multiple lookups | request 6, `test/app.test.js` |
| What is an operating system? -> direct answer | request 7 (live) |

## Latest automated test run

`npm test` (Node v26.13.0, no API keys): tests=21 pass=21 fail=0 

Installed versions: @langchain/core@1.5.4 @langchain/google@0.2.20 @langchain/tavily@1.2.2 dotenv@18.0.10 express@5.3.0 langchain@1.6.11 zod@4.6.7  
