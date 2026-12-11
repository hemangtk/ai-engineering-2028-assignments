# Week 3 · Assignment 02 — Multi-Conversation AI Chat UI

A React (Vite) chat interface with **New Chat** and chat switching, talking to the Map-backed
tutor backend from Assignment 01. The backend is copied into `server/` so this folder runs
on its own (it is identical to `../01-memory-enabled-tutor/server`).

## Submission checklist (Week 3)

- [x] Existing course submission repository with clearly labeled Week 3 milestones — this folder is the multi-chat milestone; tagged week3-01..03 (see git tags)
- [x] Code, package manifests, `.env.example`, `.gitignore`, README with run instructions and API contract — `client/`, `server/`, this README
- [x] At least two conversation IDs and New Chat — UUIDs from `crypto.randomUUID()` in [evidence/multi-chat-scenarios.md](evidence/multi-chat-scenarios.md); `newChat()` in `client/src/App.jsx`
- [x] Memory-enabled behaviour per ID (server side) — [evidence/multi-chat-scenarios.md](evidence/multi-chat-scenarios.md)
- [x] At least five test cases incl. invalid input and failed responses — scenario table below; 400/502 in the evidence file; 19 backend tests
- [x] Sanitized **browser** evidence (same UUID per chat, switching, disabled controls, 502 error state, refresh) with a real key — 8 screenshots in [`evidence/screenshots/`](evidence/screenshots/) and a 36 s demo video [`evidence/demo.webm`](evidence/demo.webm). The request IDs come from a network panel built from Playwright's request log rather than a DevTools Network-tab screenshot. See [Screenshots](#screenshots).
- [x] Remaining limits explained: RAM lifetime, authorization, concurrent turns, growing context — [Limitations](#limitations)

## Screenshots

Screenshots were captured on 2026-12-12 from live local runs with `gemini-3.5-flash-lite` (this milestone has no database: server memory is an in-RAM Map). The real server (`npm start`, real key) and the Vite client were driven with Playwright in Chrome. The dark panel at the bottom left lists the `/api` requests Playwright saw, with the `conversationId` each one sent. For the 502 case the server was restarted with `GEMINI_MODEL` set to a non-existent model so the real Gemini call fails.

![Chat A: two requests with the same UUID](evidence/screenshots/01-chat-a-two-turns-same-uuid.png)

![Chat B: different UUID, no access to A](evidence/screenshots/03-chat-b-isolated-from-a.png)

![502 error state](evidence/screenshots/07-502-error-state.png)

Demo video (36 s): [`evidence/demo.webm`](evidence/demo.webm) — two chats, separate UUIDs, switching back restores the transcript.

## Setup and run (Node 20+)

```bash
# Terminal 1 — backend
cd server
cp .env.example .env        # add your own GEMINI_API_KEY (never commit .env)
npm install
npm run dev                 # http://localhost:8001
npm test                    # backend tests (fake model)
npm run evidence            # writes ../evidence/multi-chat-scenarios.md

# Terminal 2 — frontend
cd client
npm install
npm run dev                 # http://localhost:5173 (Vite proxies /api to :8001)
npm run build               # production build check
```

## API contract (reused from Assignment 01)

`POST /api/tutor/chat` — request `{ "conversationId": "<UUID>", "prompt": "..." }`,
response `200 { "conversationId": "<same UUID>", "response": "..." }`;
`400` invalid ID/prompt, `502 { "error": "AI service failed" }` provider failure.

`DELETE /api/tutor/conversations/:id` → `204` (used by the bonus Delete chat button).

## React state design (`client/src/App.jsx`)

| State | Purpose |
| --- | --- |
| `chats` | Keyed object `{ [id]: { id, title, messages } }` — the local transcripts |
| `order` | IDs in creation order (newest first) for the chat list |
| `activeId` | Which chat is visible; the transcript is **derived** as `chats[activeId]` |
| `prompt` | Text box content |
| `pendingId` | ID of the chat waiting for a reply (`null` when idle) |
| `error` | `{ chatId, message }` — shown only in the chat that failed |

- `crypto.randomUUID()` is called **only in the New Chat handler**, so every request of a chat reuses the same ID.
- `send()` captures `const originId = activeId` **before** `await`, sends it as `conversationId`, and appends the reply with an immutable update to `chats[originId]`.
- While a request is pending, Send, New Chat, Delete and switching to other chats are **disabled** (and the reply is still routed by `originId`).
- On failure, the question is marked "Not delivered" and the error is shown; **no assistant message is fabricated**.
- The title is the first message truncated to 40 characters (no LLM title generation).
- Bonus: **Delete chat** calls `DELETE /api/tutor/conversations/:id` to clear the server's Map entry for that ID, then removes the local record. Local delete alone would leave the server history in RAM until restart; server delete alone would leave a stale transcript on screen.

## Test scenarios

| # | Scenario | Expected | How to verify |
| --- | --- | --- | --- |
| 1 | New chat A, send two messages | Same UUID in both requests | Browser Network tab: compare `conversationId` in both payloads |
| 2 | New chat B | New ID, blank transcript | UI shows new ID; list has two chats |
| 3 | In B ask "Which language do I prefer?" after telling A | B's request carries B's ID; backend `[trace]` shows B history only | Network tab + server trace; backend test "chat A and chat B are isolated" |
| 4 | Switch back to A | A transcript restored; follow-ups use A's ID | UI + Network tab |
| 5 | Try to switch/new chat while loading | Buttons disabled; reply lands in originating chat | UI |
| 6 | Backend returns 502 (stop backend key / invalid key) | Red error, question marked "Not delivered", no tutor bubble | UI |
| 7 | Empty input | Send disabled; backend also returns 400 | UI + backend tests |
| 8 | Refresh page | Chat list disappears (no persistence claimed); server RAM may still hold histories | UI |
| 9 | Delete chat A | 204; A removed; reusing A's ID on server starts empty | Network tab + backend test "DELETE clears only the selected conversation" |

Automated: `server/npm test` → **19 tests, 19 pass, 0 fail**; `client/npm run build` succeeds.
The UI scenarios above are manual browser checks.

## UI state vs server RAM vs model input

- **UI state** (`chats` in React): what the student sees; lost on refresh; may contain "Not delivered" questions.
- **Server RAM** (`Map` in `memory.service.js`): successful user/assistant pairs per ID; lost on backend restart; survives a browser refresh.
- **Model input**: built by the backend for each request = system prompt + Map history for that ID + current prompt. The browser never sends history; only the ID and the new prompt.

## What the model does vs what JS enforces

The model only writes answers from the messages it receives. React decides which ID is sent and
which transcript a reply belongs to; the backend decides which history is attached, validates
the ID/prompt, and stores turns only after success. Isolation is enforced by IDs and code, not by prompts.

## Limitations

- No authentication: a conversation ID is not proof of ownership.
- Chats are not persisted in the browser; refresh loses the list (server Map still holds histories until restart). See Assignment 03 for MongoDB persistence.
- Server RAM is lost on restart and grows without bound.
- Pending requests block switching (simple and safe, but only one request at a time). Concurrent turns on the same ID are not coordinated by the backend.
- `crypto.randomUUID()` needs a secure context (localhost or HTTPS).

## Test evidence

`npm run evidence` (in `server/`) replays the requests the React client sends (one UUID per chat) and writes [evidence/multi-chat-scenarios.md](evidence/multi-chat-scenarios.md), followed by the list of manual browser checks. The committed file is a **real Gemini run** (`gemini-3.5-flash-lite`).

Automated backend tests use a fake model. The student must capture with a real `GEMINI_API_KEY`:
Network-tab screenshots showing the same UUID across two requests in chat A and a different UUID
for chat B, the restored transcript after switching, the disabled controls while loading, the 502
error state with no fabricated reply, and the empty list after refresh. Use synthetic prompts only and hide the key.

## Brief requirements checklist (secondary)

Brief requirements:
- [x] `crypto.randomUUID()` in the New Chat event handler, not per request — `client/src/App.jsx` `newChat()`
- [x] Active conversation ID + keyed local chat records (id, title, messages) + visible chat list — `App.jsx` state `chats`, `order`, `activeId`
- [x] Each new chat has its own ID and empty message list; switching restores its transcript — `makeChat()`, `selectChat()`
- [x] Selected ID sent with each call; replies shown only in the originating conversation — `send()` (`originId`)
- [x] Sending and switching disabled while pending, and replies routed by captured ID — `busy` / `pendingId`
- [x] Empty input, loading and failed requests handled; failed request never shown as assistant reply — `send()` catch, `failed` flag
- [x] Map-backed backend, no MongoDB or browser persistence — `server/services/memory.service.js`
- [x] Bonus: delete chat (local + server memory for that ID) — `deleteChat()`

Acceptance tests:
- [x] New chat A, two messages → same UUID in both requests (by design: ID created once in `newChat`) — [x] screenshot `01-chat-a-two-turns-same-uuid.png`
- [x] New chat B → new ID, blank transcript — `newChat()` — [x] screenshot `02-new-chat-b-blank.png`
- [x] Question in B referring only to A → no A history supplied — backend test `chat A and chat B are isolated` — [x] live check `03-chat-b-isolated-from-a.png`
- [x] Switch back to A → transcript restored, follow-ups use A ID — `selectChat()` — [x] screenshots `04-switch-back-to-a-restored.png`, `06-follow-up-uses-chat-a-id.png`
- [x] Switch during loading → blocked — disabled buttons + `selectChat()` guard
- [x] Backend returns 502 → error visible, no fabricated response — `send()` catch — [x] screenshot `07-502-error-state.png`
- [x] Refresh → list disappears, no persistence claimed — plain React state; documented above
