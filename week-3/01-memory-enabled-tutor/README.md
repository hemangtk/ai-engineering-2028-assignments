# Week 3 · Assignment 01 — Memory-Enabled Coding Tutor

An Express + LangChain (Gemini) backend that shows, in three stages, why the
**application** has to manage conversation history:

| Stage | Where | Model input | Problem |
| --- | --- | --- | --- |
| 1. Stateless | `POST /api/stages/stateless/chat` (`controllers/stages.js`) | system + current prompt | Follow-ups ("explain the previous example") fail |
| 2. One global array | `POST /api/stages/array/chat` + `services/arrayMemory.demo.js` | system + **everyone's** history + prompt | Chat B sees chat A's messages (shared-history leak) |
| 3. Map keyed by ID (final) | `POST /api/tutor/chat` + `services/memory.service.js` | system + **this ID's** history + prompt | Isolated; lost on restart |

The stage routes are kept only so the milestones can be compared; the real API is `/api/tutor`.

## Submission checklist (Week 3)

- [x] Existing course submission repository with clearly labeled Week 3 milestones — this folder is the Array/Map milestone; tagged week3-01..03 (see git tags)
- [x] Code, package manifest, `.env.example`, `.gitignore`, README with run instructions and API contract — `server/`, this README
- [x] Stateless vs memory-enabled behaviour — [evidence/tutor-scenarios.md](evidence/tutor-scenarios.md) (Stage 1 vs Stage 3), test `STAGE 1 stateless`
- [x] At least two conversation IDs — `chat-a` / `chat-b` in [evidence/tutor-scenarios.md](evidence/tutor-scenarios.md), test `chat A and chat B are isolated`
- [x] Restart behaviour (Map is lost) — simulated in the evidence file; [x] real stop/start with screenshot: `evidence/screenshots/10-chat-b-after-a-real-server-restart.png`
- [x] At least five test cases incl. invalid input and failed responses — 19 automated tests; [evidence/tutor-scenarios.md](evidence/tutor-scenarios.md) has 400 and 502 cases
- [x] Sanitized Postman/terminal evidence from a **real-key** run — 11 Postman-style request screenshots (chat A/B recall, stateless stage, clear 204, 400s, real restart, forced 502) and a terminal `[trace]` screenshot in [`evidence/screenshots/`](evidence/screenshots/). See [Screenshots](#screenshots).
- [x] Remaining limits explained: RAM lifetime, authorization, concurrent turns, growing context — [Limitations](#limitations)

## Screenshots

Screenshots were captured on 2026-12-12 from live local runs with `gemini-3.5-flash-lite` (no database: memory is an in-RAM Map). Each request went to the real server (`npm start`, real key); the capture script rendered the actual request, response and the server's `[trace]` lines as a Postman-style page. The server was really stopped and started for the restart case, and restarted with `GEMINI_MODEL` set to a non-existent model to force a real 502 (the key was unchanged). Keys never appear.

![Chat A recalls (history=2)](evidence/screenshots/02-chat-a-recalls-same-id.png)

![After a real restart: memory gone](evidence/screenshots/10-chat-b-after-a-real-server-restart.png)

![Terminal trace log](evidence/screenshots/12-terminal-trace-log.png)

## Setup and run (Node 20+)

```bash
cd server
cp .env.example .env      # put your own GEMINI_API_KEY in .env (never commit it)
npm install
npm run dev               # http://localhost:8001
npm test                  # automated tests (fake model, no key needed)
npm run demo:array        # offline trace of the 3 stages with synthetic data
npm run evidence          # writes ../evidence/tutor-scenarios.md (real model if GEMINI_API_KEY is set, else labelled mock)
```

## Folder structure

```
server/
  app.js                    createApp(): routes + central error handler (no listen)
  index.js                  loads .env and starts the server
  prompts/TutorPrompt.js    tutor system prompt
  services/llm.service.js   lazy ChatGoogle model, generateText(), setLlm() for tests
  services/memory.service.js   FINAL Map memory (getHistory/appendTurn/clearConversation)
  services/arrayMemory.demo.js STAGE 2 global array (demo only)
  controllers/tutor.js      final chat + clear handlers
  controllers/stages.js     stage 1 and stage 2 handlers
  utils/validation.js       ID regex and prompt validation
  utils/trace.js            sanitized model-input trace (roles/counts only)
  scripts/demo-array-leak.js   offline stage comparison
  scripts/evidence.js         npm run evidence -> ../evidence/tutor-scenarios.md
  tests/                    node:test + supertest
```

## API contract

`POST /api/tutor/chat`

```json
{ "conversationId": "chat-1", "prompt": "I am a beginner learning closures. Explain with a small example." }
```

| Status | Body |
| --- | --- |
| 200 | `{ "conversationId": "chat-1", "response": "..." }` |
| 400 | `{ "error": "conversationId must be 1-100 letters, digits, hyphens or underscores" }` / `{ "error": "A non-empty prompt is required" }` / malformed JSON / prompt > 4000 chars |
| 502 | `{ "error": "AI service failed" }` — provider error, empty output, or missing key |
| 500 | `{ "error": "Server error" }` — unexpected bug |

`DELETE /api/tutor/conversations/:id` → `204` (also for an ID that had no history). Reusing the ID starts an empty history. Invalid ID → `400`.

Teaching-only: `POST /api/stages/stateless/chat` `{ "prompt" }`, `POST /api/stages/array/chat` `{ "conversationId", "prompt" }`, `DELETE /api/stages/array/history`.

## How the model input is assembled (final stage)

```
[ { role: "system", content: TUTOR_SYSTEM_PROMPT },
  ...getHistory(conversationId),        // copies of previous user/assistant pairs, oldest first
  { role: "user", content: prompt } ]   // current prompt, exactly once
```

The current prompt is **not** stored before the call. Only after `generateText()` returns a
non-empty reply does `appendTurn(id, prompt, reply)` store both messages. If the model fails,
nothing is stored, so the next turn does not contain a "dangling" question.

## Sanitized trace logging

Every model call prints one line (silence with `TRACE_LOGS=off`):

```
[trace] stage=stateless conversation=chat-a messages=2 history=0 roles=system,user
[trace] stage=array conversation=chat-b messages=6 history=4 roles=system,user,assistant,user,assistant,user
[trace] stage=map conversation=chat-b messages=4 history=2 roles=system,user,assistant,user
```

Only roles and counts are logged — never message contents, keys or provider metadata.
`npm run demo:array` prints the full synthetic inputs of each stage using a fake model, which is
the stage comparison evidence (stage 2 shows chat B receiving "My preferred language is JavaScript").

## Test scenarios

| # | Scenario | Steps | Expected | Automated |
| --- | --- | --- | --- | --- |
| 1 | Recall in chat A | A: "My preferred language is JavaScript." then A: "Which language do I prefer?" | Second model input contains the first turn; answer says JavaScript | yes (input) |
| 2 | Isolation | B: "My preferred language is Python." then B: "Which language?" | B's model input contains Python, never JavaScript | yes |
| 3 | Simplify previous example | A: "Show a closure example" then "Simplify the previous example" | Previous assistant message is in the input | yes |
| 4 | Clear A | `DELETE /api/tutor/conversations/chat-a` then chat A | 204; next A input is only system + user | yes |
| 5 | B after clearing A | chat B | B history unaffected | yes |
| 6 | Restart backend | stop and start `npm run dev`, ask A a follow-up | Map is empty; model does not know earlier turns | unit (clear-all) + manual |
| 7 | Missing ID / bad ID / empty prompt / too long | various bodies | 400, no model call | yes |
| 8 | Model failure | provider throws or returns blank text | 502; stored history unchanged | yes |
| 9 | Stateless stage | two calls to stage 1 | follow-up input has no history | yes |
| 10 | Global array stage | A then B on stage 2 | B's input contains A's message (the bug) | yes |

Current automated result: `npm test` → **19 tests, 19 pass, 0 fail** (6 memory-service unit tests + 13 route tests).

## What the model does vs what JavaScript enforces

- **Model:** writes the explanation and interprets follow-ups using whatever messages it is given. It has no memory of its own; every call is independent.
- **JavaScript:** decides *which* messages the model sees (system prompt once, only the matching
  conversation's history, current prompt once), validates IDs and prompts, stores a turn only after
  success, clears one conversation, and maps failures to 400/502/500. A system-prompt sentence like
  "don't mix conversations" cannot enforce isolation — only the Map lookup by ID does.

## Limitations

- **No authentication / ownership:** anyone who knows or guesses an ID can read-by-continuing or clear that conversation. IDs partition data; they do not authorize.
- **RAM lifetime:** all history disappears when the process restarts or crashes; it is also not shared between multiple server instances.
- **Unbounded growth:** each conversation's array (and the number of conversations) grows forever; long chats eventually exceed the model's context window and cost more tokens. No sliding window/summarization (future class).
- **Concurrency:** two simultaneous requests on the same ID both read the same history; both turns are appended in completion order, so neither saw the other.
- Stage 2 is intentionally unsafe and exists only for the demonstration.

## Test evidence

`npm run evidence` replays the scenarios with supertest and writes sanitized request/response pairs and model-input traces (roles, counts, short synthetic previews; keys redacted) to [evidence/tutor-scenarios.md](evidence/tutor-scenarios.md). The committed file is a **real Gemini run** (`gemini-3.5-flash-lite`); re-run it with your key to regenerate it.

Automated tests use a **fake model** injected with `setLlm()`, so they prove the application
logic (validation, history selection, isolation, failure handling) but not Gemini's wording.
The student must capture the real evidence with their own `GEMINI_API_KEY`:
Postman/Thunder Client screenshots of chat A/B recall, clear (204), 400 cases, a forced 502
(e.g. temporarily invalid key), the terminal `[trace]` lines for each stage, and the behaviour after
a restart. Do not include the key or real private conversations in screenshots.

## Brief requirements checklist (secondary)

Brief requirements:
- [x] Stateless behaviour with system + current user message only — `controllers/stages.js` `statelessChat`; test `STAGE 1 stateless`
- [x] Single JavaScript array intermediate stage showing shared-history risk with synthetic data — `services/arrayMemory.demo.js`, `scripts/demo-array-leak.js`; test `STAGE 2 global array`
- [x] Map keyed by conversation ID in a separate service — `services/memory.service.js`; `tests/memory.service.test.js`
- [x] System prompt, matching history and current prompt in chronological order passed to LangChain — `controllers/tutor.js`; test `model input = system once, history in order, current prompt exactly once`
- [x] Store both messages only after a successful non-empty response — `appendTurn` after `generateText`; tests `provider failure ...`, `empty model output ...`
- [x] Validate IDs and prompts (400) and provider failure (502) — `utils/validation.js`, `app.js` error handler; tests
- [x] Clear one conversation without affecting others; no cross-conversation history — `DELETE /api/tutor/conversations/:id`; test `DELETE clears only the selected conversation`
- [x] Terminal trace comparing model inputs per stage, sanitized — `utils/trace.js`, `npm run demo:array` — [x] terminal screenshot of the real-key server's `[trace]` lines (stateless stage history=0 vs tutor history=2): `evidence/screenshots/12-terminal-trace-log.png`
- [x] Bonus: dependency-free unit tests for the memory service with Node's test runner — `tests/memory.service.test.js`

Acceptance tests:
- [x] Chat A recalls JavaScript (model receives the earlier turn) — test `model input = ...` — [x] live check with real Gemini: "You prefer JavaScript." (`evidence/screenshots/02-chat-a-recalls-same-id.png`)
- [x] Chat B recalls Python, not A's information — test `chat A and chat B are isolated` — [x] live check with real Gemini: "You prefer Python!" (`evidence/screenshots/04-chat-b-recalls-python-never-javascript.png`)
- [x] Simplify previous example uses previous assistant message — test `follow-up can use the previous assistant message`
- [x] Clear chat A → next A request has empty history — test `DELETE clears only ...`
- [x] Chat B after clearing A unaffected — same test
- [x] Restart backend → Map histories disappear — module-level `Map` in RAM; unit test `clearing everything simulates a restart` — [x] real stop/start of `npm start`: chat B no longer knows its language (`evidence/screenshots/10-chat-b-after-a-real-server-restart.png`)
- [x] Missing ID / empty prompt → 400 — test `missing ID, bad ID characters and empty prompt return 400`
- [x] Model failure → successful-turn history unchanged — test `provider failure returns 502 and leaves history unchanged`
