# Assignment 02 evidence — multi-conversation chat (server side)

> **Mock model run (no GEMINI_API_KEY) — replace with a real-key run.** Assistant text below comes from a fake model that only reports which earlier messages it received; application behaviour (status codes, history selection, storage) is real.

Generated: 2026-12-11T17:07:41.161Z by `npm run evidence`. Synthetic data only.
Model input traces list roles, message counts and short previews of the synthetic user/assistant messages (system prompt omitted).

Chat A ID: `89926156-941d-4a1f-b02f-2f869808dfd2`  
Chat B ID: `aa723892-2764-4250-9b66-1e4475d57d83` (random per run)

## Chat A — two messages, same UUID

### A1

```http
POST /api/tutor/chat
{
  "conversationId": "89926156-941d-4a1f-b02f-2f869808dfd2",
  "prompt": "My preferred language is JavaScript."
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "89926156-941d-4a1f-b02f-2f869808dfd2",
  "response": "[mock reply] I see no earlier messages in this conversation. Current question: \"My preferred language is JavaScript.\""
}
```

Model input: 2 messages (history 0) — roles `system,user`
  - user: My preferred language is JavaScript.

### A2 (same ID as A1)

```http
POST /api/tutor/chat
{
  "conversationId": "89926156-941d-4a1f-b02f-2f869808dfd2",
  "prompt": "Which language do I prefer?"
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "89926156-941d-4a1f-b02f-2f869808dfd2",
  "response": "[mock reply] Earlier user messages I can see: \"My preferred language is JavaScript.\". Current question: \"Which language do I prefer?\""
}
```

Model input: 4 messages (history 2) — roles `system,user,assistant,user`
  - user: My preferred language is JavaScript.
  - assistant: [mock reply] I see no earlier messages in this conversation. Current q…
  - user: Which language do I prefer?

## Chat B — new ID, blank history

### B1: question that refers only to A

```http
POST /api/tutor/chat
{
  "conversationId": "aa723892-2764-4250-9b66-1e4475d57d83",
  "prompt": "Which language did I say I prefer?"
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "aa723892-2764-4250-9b66-1e4475d57d83",
  "response": "[mock reply] I see no earlier messages in this conversation. Current question: \"Which language did I say I prefer?\""
}
```

Model input: 2 messages (history 0) — roles `system,user`
  - user: Which language did I say I prefer?

## Switch back to A — follow-up uses A's ID and history

### A3

```http
POST /api/tutor/chat
{
  "conversationId": "89926156-941d-4a1f-b02f-2f869808dfd2",
  "prompt": "Give me a one-line example in that language."
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "89926156-941d-4a1f-b02f-2f869808dfd2",
  "response": "[mock reply] Earlier user messages I can see: \"My preferred language is JavaScript.\"; \"Which language do I prefer?\". Current question: \"Give me a one-line example in that language.\""
}
```

Model input: 6 messages (history 4) — roles `system,user,assistant,user,assistant,user`
  - user: My preferred language is JavaScript.
  - assistant: [mock reply] I see no earlier messages in this conversation. Current q…
  - user: Which language do I prefer?
  - assistant: [mock reply] Earlier user messages I can see: "My preferred language i…
  - user: Give me a one-line example in that language.

## Failed request (simulated provider error) — client shows an error, no reply

### A4 while the provider fails

```http
POST /api/tutor/chat
{
  "conversationId": "89926156-941d-4a1f-b02f-2f869808dfd2",
  "prompt": "This should fail."
}
```

Response: **HTTP 502**

```json
{
  "error": "AI service failed"
}
```

Model input: 8 messages (history 6) — roles `system,user,assistant,user,assistant,user,assistant,user`
  - user: My preferred language is JavaScript.
  - assistant: [mock reply] I see no earlier messages in this conversation. Current q…
  - user: Which language do I prefer?
  - assistant: [mock reply] Earlier user messages I can see: "My preferred language i…
  - user: Give me a one-line example in that language.
  - assistant: [mock reply] Earlier user messages I can see: "My preferred language i…
  - user: This should fail.

Server-side history for chat A before: 6, after: 6 (unchanged). The React client marks the question "Not delivered" and shows the error text; it never inserts an assistant bubble.

## Invalid input

### Empty prompt (the UI also disables Send)

```http
POST /api/tutor/chat
{
  "conversationId": "89926156-941d-4a1f-b02f-2f869808dfd2",
  "prompt": "   "
}
```

Response: **HTTP 400**

```json
{
  "error": "A non-empty prompt is required"
}
```

Model input: _no model call_

## Bonus — Delete chat B (server memory for that ID)

### DELETE chat B

```http
DELETE /api/tutor/conversations/aa723892-2764-4250-9b66-1e4475d57d83
```

Response: **HTTP 204**

Model input: _no model call_

## Manual browser checks (student action — screenshots required)

These cannot be produced by a script. Capture them in the browser (DevTools → Network) with a real key:
- [ ] Chat A: two requests show the same `conversationId` in the payload.
- [ ] New Chat B: different UUID, blank transcript, two entries in the chat list.
- [ ] Switch back to A: transcript restored; next request uses A's UUID.
- [ ] While "Tutor is thinking…", New Chat / other chats / Send are disabled.
- [ ] Backend 502 (e.g. invalid key): red error, question marked "Not delivered", no tutor bubble.
- [ ] Refresh: chat list is empty (no browser persistence claimed).

