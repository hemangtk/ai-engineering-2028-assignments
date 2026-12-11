# AI Engineering — Week 3 Solutions

One mini-project (a coding tutor) evolving across three milestones. Each folder is self-contained
so the Array/Map and MongoDB stages can be evaluated independently.

| # | Folder | What it shows | Automated checks |
| --- | --- | --- | --- |
| 01 | [01-memory-enabled-tutor](01-memory-enabled-tutor/) | Stateless → global array (leak demo) → Map memory; `POST /api/tutor/chat`, `DELETE /api/tutor/conversations/:id` | 19/19 tests |
| 02 | [02-multi-chat-frontend](02-multi-chat-frontend/) | React multi-chat UI (UUID per New Chat, keyed chats, safe async routing) + copy of 01's backend | build OK, 19/19 backend tests |
| 03 | [03-persistent-conversation-memory](03-persistent-conversation-memory/) | MongoDB Conversation/Message models, upsert, history APIs; bonus client reopens chats after refresh | 13/13 tests (mongodb-memory-server), build OK |

## Common design

- Express 5 + `@langchain/google` (`ChatGoogle`) + React 19/Vite 6 + Mongoose 8, matching StudyPilot.
- `server/app.js` exports `createApp()`; `index.js` loads `.env`, connects (03) and listens on `PORT` (8001).
- `services/llm.service.js` creates the Gemini model lazily and exposes `setLlm()` so tests and evidence runs can inject a fake model. Provider failures and empty output become HTTP 502.
- Conversation IDs: 1–100 letters, digits, `-` or `_`. The current prompt is sent exactly once; history is stored only after a successful non-empty reply.
- `npm run evidence` in each `server/` writes sanitized scenario evidence to the assignment's `evidence/` folder (real model if `GEMINI_API_KEY` is set, otherwise clearly labelled mock output).

## Quick start

```bash
cd 01-memory-enabled-tutor/server && cp .env.example .env && npm install && npm test && npm run dev
```

See each folder's README for the API contract, test scenarios, "model vs code" responsibilities, limitations and the submission checklist.

## Student actions still required

- Put your own `GEMINI_API_KEY` (and `MONGO_URI` for 03) in `server/.env` — never commit it.
- Re-run `npm run evidence` in each server with real credentials to replace the mock-model evidence files.
- Done: Postman-style and browser screenshots (real restart, 502 state, two chat IDs, refresh behaviour) are in each `evidence/screenshots/`, with demo videos for 02 and 03. They were captured from live local runs with `gemini-3.5-flash-lite` and an in-memory MongoDB.
- Still to do: MongoDB Compass/Atlas screenshots from your own database.
- Commit/tag each folder as a labeled Week 3 milestone.
