# Week 3 · Assignment 03 — Persistent AI Conversation History

The tutor from Assignment 01 with the in-RAM `Map` replaced by MongoDB (Mongoose
`Conversation` + `Message` models), plus two read-only history endpoints. The bonus React
client (Assignment 02's UI) reopens saved chats after a browser refresh.

## Submission checklist (Week 3)

- [x] Existing course submission repository with clearly labeled Week 3 milestones — this folder is the MongoDB milestone; 01 (Array/Map) and 02 (UI) stay separate; tagged week3-01..03 (see git tags)
- [x] Code, package manifests, `.env.example`, `.gitignore`, README with run instructions and API contracts — `server/`, `client/`, this README
- [x] Memory-enabled behaviour and at least two conversation IDs — [evidence/persistence-scenarios.md](evidence/persistence-scenarios.md) (`ev-*-a`, `ev-*-b`)
- [x] Restart persistence — "Restart backend and reuse the ID" in the evidence file (disconnect/reconnect + new app instance); test `restart: new app instance ...` — [x] real stop/start of the server process (`npm start`) with a real key and the same MongoDB: `evidence/screenshots/04-reopened-after-server-restart.png`, `05-follow-up-after-restart-uses-history.png`
- [x] New Chat — `client/src/App.jsx` `newChat()` (bonus client)
- [x] At least five test cases incl. invalid input and failed responses — 13 automated tests; evidence file has 400, 404, 502 and DB-down 500 cases
- [x] Synthetic database records and explanation of history retrieval/transformation — "Synthetic database records" section of the evidence file; [History retrieval](#how-history-is-retrieved-and-turned-into-model-messages) below
- [x] Sanitized browser evidence from a **real-key** run — 8 screenshots in [`evidence/screenshots/`](evidence/screenshots/) (two chats, reopen after refresh, reopen after server restart, follow-up uses stored history, 502 not saved, backend down) and a 33 s demo video [`evidence/demo.webm`](evidence/demo.webm). See [Screenshots](#screenshots).
- [x] Compass/Atlas screenshots from a **real-database** run — MongoDB Atlas M0 cluster `ai-assignments` (ap-south-1), database `code_tutor_w3a3`: `npm run evidence` and the real server + bonus client ran against Atlas, including a real server process restart that reopens history from Atlas ([Atlas run](#atlas-run)). The stored conversations/messages and the `{ conversationId: 1, createdAt: 1, _id: 1 }` index are shown in [`evidence/atlas-records.md`](evidence/atlas-records.md) and `evidence/screenshots/atlas-data-explorer.png`, a view rendered from live Node-driver queries (not a screenshot of the Atlas web UI or the Compass GUI)
- [x] Remaining limits explained: authorization, concurrent turns, growing context (RAM lifetime is solved here; see Limitations)

## Screenshots

Screenshots were captured on 2026-12-12 from live local runs with `gemini-3.5-flash-lite` and an in-memory MongoDB (mongodb-memory-server). The real server (`npm start`, real key) and the Vite client (`npm run dev`) were driven with Playwright in Chrome; the dark caption in each image says what the step shows. The same in-memory MongoDB instance stayed up while the backend process was stopped and started, so the restart screenshots show real persistence across server restarts. The bottom-left panel lists the `/api` requests Playwright saw. For the 502 case the server was restarted with `GEMINI_MODEL` set to a non-existent model.

![Chats reopen after a page refresh](evidence/screenshots/03-reopened-after-page-refresh.png)

![Chats reopen after a server restart](evidence/screenshots/04-reopened-after-server-restart.png)

![502: turn not saved](evidence/screenshots/06-502-error-not-saved.png)

Demo video (33 s): [`evidence/demo.webm`](evidence/demo.webm) — open saved chats, new chat, server restart, reopen.

### Atlas run

On 2026-12-12 the app was run against **MongoDB Atlas** (M0 cluster `ai-assignments`, ap-south-1, database
`code_tutor_w3a3`; `MONGO_URI=mongodb+srv://<user>:<password>@ai-assignments.<id>.mongodb.net/code_tutor_w3a3` in the
gitignored `server/.env`): `npm run evidence` (the committed evidence file), then `npm start` + the bonus client driven
with Playwright. The backend process was really stopped and started again (`npm start`, new PID) between screenshots 01
and 02; after the restart the chat list and transcript were reloaded from Atlas and a follow-up used the stored history.
Screenshots: `atlas-run-01-chat-saved-to-atlas.png`, `atlas-run-02-reopened-after-server-restart.png`,
`atlas-run-03-follow-up-uses-atlas-history.png`. Afterwards the database was queried live with the Node driver
(collections, counts, `collection.indexes()`, newest documents) and rendered as an Atlas Data Explorer–style page —
[`evidence/atlas-records.md`](evidence/atlas-records.md) has the same data as text. This is not the Atlas web UI or
Compass: GUI apps could not be driven here.

![Atlas data (driver-rendered view)](evidence/screenshots/atlas-data-explorer.png)

![Atlas run: reopened after a real server restart](evidence/screenshots/atlas-run-02-reopened-after-server-restart.png)

## Setup and run (Node 20+)

```bash
# Terminal 1 — backend (needs a MongoDB: local mongod or Atlas)
cd server
cp .env.example .env        # set GEMINI_API_KEY and MONGO_URI (never commit .env)
npm install
npm run dev                 # http://localhost:8001
npm test                    # 13 tests: fake model + mongodb-memory-server (downloads a mongod binary on first run)
npm run evidence            # writes ../evidence/persistence-scenarios.md
                            #   real Gemini if GEMINI_API_KEY is set, else labelled mock
                            #   MONGO_URI / MONGODB_URI if set, else a temporary in-memory MongoDB

# Terminal 2 — bonus client
cd client
npm install
npm run dev                 # http://localhost:5173 (proxies /api to :8001)
```

## Data model

| Collection | Fields | Notes |
| --- | --- | --- |
| `Conversation` | `_id` (String — the conversation ID), `title` (first prompt, max 100 chars), `createdAt`, `updatedAt` | `_id` is the client's ID, so lookups need no extra field |
| `Message` | `_id` (ObjectId), `conversationId` (String), `role` (`user`/`assistant`), `content`, `createdAt`, `updatedAt` | Compound index `{ conversationId: 1, createdAt: 1, _id: 1 }` |

`Message.conversationId` is a plain reference: MongoDB does **not** enforce it like a foreign key.

## API contract

| Method & path | Request | Success | Errors |
| --- | --- | --- | --- |
| `POST /api/tutor/chat` | `{ "conversationId": "chat-1", "prompt": "..." }` | `200 { "conversationId", "response" }` (unchanged from 01) | `400` invalid ID/prompt, `502` provider failure/empty output, `500` database failure |
| `GET /api/conversations` | — | `200 [{ "id", "title", "updatedAt" }]`, most recently updated first (max 100) | `500` |
| `GET /api/conversations/:id/messages` | — | `200 { "conversationId", "messages": [{ "role", "content" }] }` chronological | `400` invalid ID, `404` unknown conversation, `500` |
| `DELETE /api/tutor/conversations/:id` | — | `204` (removes conversation + messages) | `400`, `500` |

The GET routes never call the model.

## How history is retrieved and turned into model messages

```js
// services/conversation.service.js
Message.find({ conversationId })            // only this conversation
  .sort({ createdAt: 1, _id: 1 })           // chronological; _id breaks timestamp ties
  .select({ role: 1, content: 1, _id: 0 })  // projection: only what the model needs
  .lean();                                  // plain objects, not Mongoose documents
// -> [{ role: "user", content: "..." }, { role: "assistant", content: "..." }]
```

The controller then builds `[system prompt, ...history, current prompt]` — the current prompt appears exactly once.
Storing data alone does not give the model memory: the application must read it and send it on every call.

## Successful-turn write (`saveTurn`)

1. `Conversation.updateOne({ _id }, { $setOnInsert: { title: prompt.slice(0, 100) } }, { upsert: true })` — creates metadata on the first successful turn; later turns keep the original title while Mongoose timestamps bump `updatedAt`.
2. `Message.insertMany([user, assistant])` — ObjectIds are generated in array order, so the user message sorts before the assistant even with an identical `createdAt`.

Both writes are **awaited before** the response is sent. They are **not atomic**: if step 2 fails after step 1, the conversation metadata exists (or has a newer `updatedAt`) without the new messages. The client still gets `500`, never a false success. A transaction (replica set) would be the fix.

## Error separation

| Failure | Where | Status |
| --- | --- | --- |
| Invalid ID / empty or too-long prompt / malformed JSON | validation, before DB and model | 400 |
| Unknown conversation in GET messages | `Conversation.exists` | 404 |
| Gemini error, missing key, empty output | `generateText()` → `AiServiceError` | 502 — nothing written |
| MongoDB unreachable or write failure | history read or `saveTurn` | 500 `{ "error": "Server error" }` |

## Test scenarios (automated: `npm test` → **13 tests, 13 pass, 0 fail**)

| # | Scenario | Expected | Test / evidence |
| --- | --- | --- | --- |
| 1 | Fresh ID, successful first turn | 1 conversation + 2 messages | `fresh ID, first successful turn`; evidence "DB counts after A1" |
| 2 | Second turn, same ID | same metadata, 4 messages, title kept, `updatedAt` newer | `second turn: ...` |
| 3 | Restart backend and reuse ID | stored history reaches the model | `restart: new app instance + reconnected DB ...` |
| 4 | Different ID | no messages from the first conversation in context | `different ID gets no messages ...` |
| 5 | List conversations | correct titles, latest activity first | `GET /api/conversations lists titles ...` |
| 6 | Read existing / unknown / invalid | ordered messages / 404 / 400 | `GET messages returns chronological ...` |
| 7 | Equal timestamps | `_id` tie-breaker order | `equal createdAt values are ordered by _id` |
| 8 | Provider failure or empty output | 502, nothing written | `provider failure / empty output → 502 ...` |
| 9 | Invalid input | 400, no model call, no writes | `invalid ID / empty prompt → 400 ...` |
| 10 | Database unavailable | controlled 500, model not called | `database unavailable → controlled 500 ...` |
| 11 | Write fails after model success | 500 (not 502), no success | `write failure after a successful model call ...` |
| 12 | Delete | 204, other conversations untouched | `DELETE removes the conversation ...` |

The old Map-only tests from 01 were replaced by these database tests (01 keeps its own).

## What the model does vs what JS/DB enforces

- **Model:** answers using the messages it is sent; it cannot read MongoDB and has no memory between calls.
- **JavaScript:** validates input, chooses the history query, orders and projects it, builds the message list, decides when a turn counts as successful, maps errors to 400/404/502/500.
- **MongoDB/Mongoose:** stores documents durably, enforces schema (enum roles, title length, ID pattern), the compound index makes the per-conversation sorted read efficient, and `$setOnInsert` keeps the first title.

## Limitations

- **No authentication / ownership:** anyone who knows an ID can continue, read or delete that conversation. IDs partition data; they are not authorization.
- **Concurrency:** two simultaneous turns on the same ID read the same history and both append; neither saw the other. Writes are not in a transaction.
- **Unbounded history:** every turn is re-sent to the model, so long conversations grow token cost and will eventually exceed the context window (no sliding window/summary yet). The list endpoint is capped at 100.
- **RAM lifetime:** solved for history (it survives restarts); the bonus client still keeps unsent/failed messages only in the tab.
- Local, single-user classroom app with synthetic data; do not deploy publicly.

## Test evidence

`npm run evidence` writes [evidence/persistence-scenarios.md](evidence/persistence-scenarios.md): sanitized request/response pairs, model-input traces (roles, counts, short synthetic previews), DB counts after each step and the synthetic Conversation/Message documents. Keys and URI credentials are redacted. The committed file is a **real Gemini run against MongoDB Atlas** (database `code_tutor_w3a3`). Browser screenshots (including real backend restarts and the bonus client reopening chats after refresh) are in `evidence/screenshots/`, and the Atlas data view is `atlas-data-explorer.png` / [`atlas-records.md`](evidence/atlas-records.md).

## Brief requirements checklist (secondary)

- [x] Separate Mongoose Conversation and Message models — `server/models/`
- [x] Async history query, lean + projection to role/content — `getHistory()`
- [x] Chronological order with `_id` tie-breaker — `sort({ createdAt: 1, _id: 1 })`; tie-breaker test
- [x] Upsert metadata on first successful turn, original title retained — `saveTurn()`; second-turn test
- [x] Store the successful pair after generation; awaited before success — `controllers/tutor.js`
- [x] 400 / 404 / 502 / 500 — tests 6, 8, 9, 10, 11
- [x] List and messages GET endpoints without model calls; IDs documented as not ownership — `controllers/conversations.js`
- [x] Bonus: React chat list reopens chats after refresh — `client/src/App.jsx` (`useEffect` + `selectChat`) — [x] browser screenshots: `evidence/screenshots/03-reopened-after-page-refresh.png`, `atlas-run-02-reopened-after-server-restart.png`
- [x] Acceptance rows (fresh ID, second turn, restart, different ID, list, read/404, provider failure, DB unavailable) — tests 1–10 and the evidence file
