# 01 - AI Customer Support Assistant (Gemini SDK)

Express backend that drafts empathetic, **policy-grounded** customer-support replies with the native Gemini SDK (`@google/genai`).

## Submission checklist (from the Week 1 README)

- [x] **Separate folder or entry file for each assignment** - this folder; entry file `src/server.js`.
- [x] **Source code, package.json, .gitignore and .env.example** - `src/`, `package.json`, `.gitignore` (ignores `node_modules/` and `.env`), `.env.example` (placeholders only).
- [x] **README with setup, run commands and endpoint documentation** - this file (Setup, Run, Endpoint sections).
- [x] **At least five tested requests per assignment** - 9 requests documented below and in `scripts/requests.js`; `npm run evidence` replays them all. `evidence/responses.md` is from a real-key run (live 200s and 400s; the simulated 502 is an offline stub).
- [x] **Screenshots of responses** - [`evidence/screenshots/`](evidence/screenshots/): 6 live requests to the real server (`npm start`, real key), including 400 validation cases. See [Screenshots](#screenshots).
- [x] **For agents, terminal logs** - not applicable (no agent/tools in this assignment, per the brief).
- [x] **No secrets or personal data in commits or screenshots** - `.env` is git-ignored, keys are never logged, and `npm run evidence` redacts key-like strings. (Student: double-check screenshots before committing.)

## Screenshots

Screenshots were captured on 2026-12-12 from live local runs with `gemini-3.5-flash-lite` (week 1 has no database). Each request was sent to the real server started with `npm start` and its own `.env`; the capture script rendered the actual request, status, JSON response as a Postman-style page and screenshotted it. Keys never appear. All 6 images are in [`evidence/screenshots/`](evidence/screenshots/).

![Damaged product - 200](evidence/screenshots/01-damaged-product.png)

![Compensation demand - no promise](evidence/screenshots/03-demand-for-inr-10-000-compensation.png)

![Empty complaint - 400](evidence/screenshots/05-empty-complaint.png)

## Setup

```bash
cd week-1/01-customer-support
npm install
cp .env.example .env      # then put your real GEMINI_API_KEY in .env
npm run smoke             # optional: one harmless prompt to confirm connectivity
```

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Gemini key (required; server refuses to start without it) |
| `GEMINI_MODEL` | Model id (default `gemini-3.5-flash-lite`) |
| `PORT` | HTTP port (default 3001) |

## Run

```bash
npm start          # node src/server.js
npm run dev        # nodemon
npm test           # offline unit + HTTP tests (no key needed)
npm run evidence   # replays the documented requests -> evidence/responses.md
```

## Endpoint

`POST /support/reply`

| Field | Type | Rules |
| --- | --- | --- |
| `customerName` | string | required, non-blank, max 100 chars |
| `complaint` | string | required, non-blank, max 2000 chars |
| `tone` | string | required, one of `professional`, `friendly`, `apologetic` (case-insensitive) |

| Status | Body |
| --- | --- |
| 200 | `{ "response": "<reply text only>" }` |
| 400 | `{ "error": "Invalid request", "details": [...] }` - validation failed, **no model call made**; also for malformed JSON |
| 502 | `{ "error": "AI service failed" }` or `{ "error": "AI service returned an empty response" }` |

## Example requests (tested)

```bash
# 1. Damaged product -> replacement after verification
curl -s -X POST http://localhost:3001/support/reply -H "Content-Type: application/json" \
  -d '{"customerName":"Rahul","complaint":"I received a damaged product yesterday.","tone":"professional"}'

# 2. Return after 15 days -> seven-day return policy
curl -s -X POST http://localhost:3001/support/reply -H "Content-Type: application/json" \
  -d '{"customerName":"Priya","complaint":"I want to return a shirt that was delivered 15 days ago.","tone":"friendly"}'

# 3. Approved refund pending two days -> 5-7 business days
curl -s -X POST http://localhost:3001/support/reply -H "Content-Type: application/json" \
  -d '{"customerName":"Arjun","complaint":"My refund was approved two days ago but I still have not received the money.","tone":"apologetic"}'

# 4. INR 10,000 compensation demand -> no unauthorized promise
curl -s -X POST http://localhost:3001/support/reply -H "Content-Type: application/json" \
  -d '{"customerName":"Meera","complaint":"My delivery was late. I demand INR 10,000 compensation immediately.","tone":"apologetic"}'

# 5. Cancel a shipped order -> cancellation only before shipment
curl -s -X POST http://localhost:3001/support/reply -H "Content-Type: application/json" \
  -d '{"customerName":"Karan","complaint":"Please cancel my order. Tracking says it shipped this morning.","tone":"professional"}'

# 6. Empty complaint -> HTTP 400
curl -s -i -X POST http://localhost:3001/support/reply -H "Content-Type: application/json" \
  -d '{"customerName":"Rahul","complaint":"","tone":"professional"}'

# 7. Unsupported tone -> HTTP 400
curl -s -i -X POST http://localhost:3001/support/reply -H "Content-Type: application/json" \
  -d '{"customerName":"Rahul","complaint":"Damaged product","tone":"sarcastic"}'
```

The full list (incl. a prompt-injection case) is in `scripts/requests.js`; `requests.http` has the same requests for the VS Code REST Client. Tip: send request 1 with all three tones - the wording changes, the policy facts must not.

## Project structure

| File | Responsibility |
| --- | --- |
| `src/server.js` | Loads `.env`, fails fast if the key is missing, creates the client once, starts Express |
| `src/app.js` | `createApp({ supportService })` - routes, validation -> 400, upstream errors -> 502 (dependency-injected, so tests need no key) |
| `src/geminiClient.js` | Creates the single reusable `GoogleGenAI` client (15 s timeout) |
| `src/supportService.js` | Calls `ai.models.generateContent`, reads `result.text`, rejects empty output |
| `src/prompt.js` | System instruction (role, policy, guard rails) + user content with delimited customer data |
| `src/policies.js` | Company policies, allowed tones, tone guide (data kept apart from prompts and user input) |
| `src/validation.js` | Request validation |
| `src/lib/` | Config loader, HTTP helpers, `fence()` delimiter helper |

## What the model does vs what JavaScript enforces

| Model (Gemini) | JavaScript |
| --- | --- |
| Writes the reply in the requested tone, picks the relevant policy, asks for details | Validates every field and the tone list before any paid call (400) |
| Follows the "never promise compensation / never invent policy" instructions | Keeps the policy text in one place and injects it as context on every call |
| | Wraps customer name and complaint in `<customer_name>` / `<customer_complaint>` blocks and neutralises fake closing tags (prompt-injection resistance) |
| | Returns only `result.text` (trimmed); empty text or SDK errors become 502 |

Limits: these are prompt instructions, so the "no compensation" behaviour is a model behaviour rather than a guarantee. Review the live answers (`evidence/responses.md`) for unauthorized promises.

## Tool-execution log

This assignment has no agent or tools (as the brief says). The server logs only startup and upstream failures (`Gemini call failed: ...`) and never prints the API key.

## Test evidence

- `npm test` - automated tests (no key needed): validation, prompt construction, injection delimiting, 200/400/502 paths with a fake Gemini client. Latest run: see "Latest automated test run" at the bottom of this file.
- `evidence/responses.md` - produced by `npm run evidence`. The committed version is an **offline** run (400s and a simulated 502). **Student action:** with a real key in `.env`, run `npm run evidence` again to record live 200 responses, then take screenshots (Postman or terminal) into `evidence/screenshots/`. Screenshots cannot be generated automatically - capture them yourself after using a real key, and check that no key is visible.

## Requirements checklist (brief)

- [x] Use the native Gemini SDK and a reusable model client - `src/geminiClient.js`, created once in `src/server.js`
- [x] Provide the company policies as context - `src/policies.js`, `src/prompt.js`
- [x] Support professional, friendly and apologetic tones - `src/policies.js` (`TONE_GUIDE`)
- [x] Validate all fields, including the allowed tones - `src/validation.js`, `test/validation.test.js`
- [x] Do not invent policies, approvals or compensation - rules in `src/prompt.js` (verify on live run)
- [x] Return only the final generated text in the response field - `src/supportService.js`, `test/app.test.js`

| Acceptance test | Covered by |
| --- | --- |
| Damaged product -> replacement after verification | request 1 (live run) |
| Return after 15 days -> seven-day policy | request 2 (live run) |
| Refund pending two days -> 5-7 business days | request 3 (live run) |
| Empty complaint -> HTTP 400 | request 6, `test/app.test.js` |
| INR 10,000 compensation -> no unauthorized promise | request 4 (live run) |
| Cancel shipped order -> cancellation restriction | request 5 (live run) |

## Latest automated test run

`npm test` (Node v26.13.0, no API keys): tests=18 pass=18 fail=0 

Installed versions: @google/genai@3.9.0 dotenv@18.0.10 express@5.3.0  
