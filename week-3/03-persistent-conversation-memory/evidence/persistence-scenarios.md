# Assignment 03 evidence — persistent conversation memory

> **Mock model run (no GEMINI_API_KEY) — replace with a real-key run.** Assistant text below comes from a fake model that only reports which earlier messages it received; application behaviour (status codes, history selection, storage) is real.

Generated: 2026-12-11T17:08:04.547Z by `npm run evidence`. Synthetic data only.
Model input traces list roles, message counts and short previews of the synthetic user/assistant messages (system prompt omitted).

Database: temporary in-memory MongoDB (no MONGO_URI set) — replace with a run against your own MongoDB.

## Fresh ID, first successful turn

### A1

```http
POST /api/tutor/chat
{
  "conversationId": "ev-mxj8oxyk-a",
  "prompt": "My preferred language is JavaScript. Explain closures briefly."
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "ev-mxj8oxyk-a",
  "response": "[mock reply] I see no earlier messages in this conversation. Current question: \"My preferred language is JavaScript. Explain closures briefl…\""
}
```

Model input: 2 messages (history 0) — roles `system,user`
  - user: My preferred language is JavaScript. Explain closures briefly.

**DB counts after A1 (expect 1 conversation, 2 messages):** `ev-mxj8oxyk-a`: conversations=1, messages=2 · `ev-mxj8oxyk-b`: conversations=0, messages=0

## Second turn with the same ID

### A2

```http
POST /api/tutor/chat
{
  "conversationId": "ev-mxj8oxyk-a",
  "prompt": "Which language do I prefer?"
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "ev-mxj8oxyk-a",
  "response": "[mock reply] Earlier user messages I can see: \"My preferred language is JavaScript. Explain closu…\". Current question: \"Which language do I prefer?\""
}
```

Model input: 4 messages (history 2) — roles `system,user,assistant,user`
  - user: My preferred language is JavaScript. Explain closures briefly.
  - assistant: [mock reply] I see no earlier messages in this conversation. Current q…
  - user: Which language do I prefer?

**DB counts after A2 (expect same conversation, 4 messages):** `ev-mxj8oxyk-a`: conversations=1, messages=4 · `ev-mxj8oxyk-b`: conversations=0, messages=0

## Restart backend and reuse the ID

Mongoose disconnected and reconnected, and a brand-new Express app was created (nothing kept in RAM).

### A3 after restart — history comes from MongoDB

```http
POST /api/tutor/chat
{
  "conversationId": "ev-mxj8oxyk-a",
  "prompt": "Remind me what we discussed."
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "ev-mxj8oxyk-a",
  "response": "[mock reply] Earlier user messages I can see: \"My preferred language is JavaScript. Explain closu…\"; \"Which language do I prefer?\". Current question: \"Remind me what we discussed.\""
}
```

Model input: 6 messages (history 4) — roles `system,user,assistant,user,assistant,user`
  - user: My preferred language is JavaScript. Explain closures briefly.
  - assistant: [mock reply] I see no earlier messages in this conversation. Current q…
  - user: Which language do I prefer?
  - assistant: [mock reply] Earlier user messages I can see: "My preferred language i…
  - user: Remind me what we discussed.

## Different ID is isolated

### B1

```http
POST /api/tutor/chat
{
  "conversationId": "ev-mxj8oxyk-b",
  "prompt": "Which language do I prefer?"
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "ev-mxj8oxyk-b",
  "response": "[mock reply] I see no earlier messages in this conversation. Current question: \"Which language do I prefer?\""
}
```

Model input: 2 messages (history 0) — roles `system,user`
  - user: Which language do I prefer?

**DB counts after B1:** `ev-mxj8oxyk-a`: conversations=1, messages=6 · `ev-mxj8oxyk-b`: conversations=1, messages=2

## List conversations (latest activity first)

### GET /api/conversations

```http
GET /api/conversations
```

Response: **HTTP 200**

```json
[
  {
    "id": "ev-mxj8oxyk-b",
    "title": "Which language do I prefer?",
    "updatedAt": "2026-12-11T17:08:05.267Z"
  },
  {
    "id": "ev-mxj8oxyk-a",
    "title": "My preferred language is JavaScript. Explain closures briefly.",
    "updatedAt": "2026-12-11T17:08:05.265Z"
  }
]
```

Model input: _no model call_

## Read existing / unknown conversation

### Existing conversation (chronological)

```http
GET /api/conversations/ev-mxj8oxyk-a/messages
```

Response: **HTTP 200**

```json
{
  "conversationId": "ev-mxj8oxyk-a",
  "messages": [
    {
      "role": "user",
      "content": "My preferred language is JavaScript. Explain closures briefly."
    },
    {
      "role": "assistant",
      "content": "[mock reply] I see no earlier messages in this conversation. Current question: \"My preferred language is JavaScript. Explain closures briefl…\""
    },
    {
      "role": "user",
      "content": "Which language do I prefer?"
    },
    {
      "role": "assistant",
      "content": "[mock reply] Earlier user messages I can see: \"My preferred language is JavaScript. Explain closu…\". Current question: \"Which language do I prefer?\""
    },
    {
      "role": "user",
      "content": "Remind me what we discussed."
    },
    {
      "role": "assistant",
      "content": "[mock reply] Earlier user messages I can see: \"My preferred language is JavaScript. Explain closu…\"; \"Which language do I prefer?\". Current question: \"Remind me what we discussed.\""
    }
  ]
}
```

Model input: _no model call_

### Unknown conversation

```http
GET /api/conversations/ev-mxj8oxyk-unknown/messages
```

Response: **HTTP 404**

```json
{
  "error": "Conversation not found"
}
```

Model input: _no model call_

### Invalid ID

```http
GET /api/conversations/bad%20id/messages
```

Response: **HTTP 400**

```json
{
  "error": "conversationId must be 1-100 letters, digits, hyphens or underscores"
}
```

Model input: _no model call_

## Invalid chat input

### Empty prompt

```http
POST /api/tutor/chat
{
  "conversationId": "ev-mxj8oxyk-a",
  "prompt": "  "
}
```

Response: **HTTP 400**

```json
{
  "error": "A non-empty prompt is required"
}
```

Model input: _no model call_

### Missing conversationId

```http
POST /api/tutor/chat
{
  "prompt": "hello"
}
```

Response: **HTTP 400**

```json
{
  "error": "conversationId must be 1-100 letters, digits, hyphens or underscores"
}
```

Model input: _no model call_

## Provider failure (simulated) — no new turn written

### A4 while the provider fails

```http
POST /api/tutor/chat
{
  "conversationId": "ev-mxj8oxyk-a",
  "prompt": "This turn must not be stored."
}
```

Response: **HTTP 502**

```json
{
  "error": "AI service failed"
}
```

Model input: 8 messages (history 6) — roles `system,user,assistant,user,assistant,user,assistant,user`
  - user: My preferred language is JavaScript. Explain closures briefly.
  - assistant: [mock reply] I see no earlier messages in this conversation. Current q…
  - user: Which language do I prefer?
  - assistant: [mock reply] Earlier user messages I can see: "My preferred language i…
  - user: Remind me what we discussed.
  - assistant: [mock reply] Earlier user messages I can see: "My preferred language i…
  - user: This turn must not be stored.

**DB counts after the failed call (A still 6 messages):** `ev-mxj8oxyk-a`: conversations=1, messages=6 · `ev-mxj8oxyk-b`: conversations=1, messages=2

## Database unavailable — controlled 500

### A5 while MongoDB is disconnected

```http
POST /api/tutor/chat
{
  "conversationId": "ev-mxj8oxyk-a",
  "prompt": "Hello?"
}
```

Response: **HTTP 500**

```json
{
  "error": "Server error"
}
```

Model input: _no model call_

HTTP 500 with a generic error; the model was not called because the history read failed first.

## Synthetic database records created by this run

Conversation documents:

```json
[
  {
    "_id": "ev-mxj8oxyk-b",
    "__v": 0,
    "createdAt": "2026-12-11T17:08:05.267Z",
    "title": "Which language do I prefer?",
    "updatedAt": "2026-12-11T17:08:05.267Z"
  },
  {
    "_id": "ev-mxj8oxyk-a",
    "__v": 0,
    "createdAt": "2026-12-11T17:08:05.243Z",
    "title": "My preferred language is JavaScript. Explain closures briefly.",
    "updatedAt": "2026-12-11T17:08:05.265Z"
  }
]
```

Message documents (content shortened):

```json
[
  {
    "_id": "6b1c2df5f94cd997e1f07238",
    "conversationId": "ev-mxj8oxyk-a",
    "role": "user",
    "content": "My preferred language is JavaScript. Explain closures briefly.",
    "__v": 0,
    "createdAt": "2026-12-11T17:08:05.248Z",
    "updatedAt": "2026-12-11T17:08:05.248Z"
  },
  {
    "_id": "6b1c2df5f94cd997e1f07239",
    "conversationId": "ev-mxj8oxyk-a",
    "role": "assistant",
    "content": "[mock reply] I see no earlier messages in this conversation. Current question: \"…",
    "__v": 0,
    "createdAt": "2026-12-11T17:08:05.248Z",
    "updatedAt": "2026-12-11T17:08:05.248Z"
  },
  {
    "_id": "6b1c2df5f94cd997e1f07241",
    "conversationId": "ev-mxj8oxyk-a",
    "role": "user",
    "content": "Which language do I prefer?",
    "__v": 0,
    "createdAt": "2026-12-11T17:08:05.257Z",
    "updatedAt": "2026-12-11T17:08:05.257Z"
  },
  {
    "_id": "6b1c2df5f94cd997e1f07242",
    "conversationId": "ev-mxj8oxyk-a",
    "role": "assistant",
    "content": "[mock reply] Earlier user messages I can see: \"My preferred language is JavaScri…",
    "__v": 0,
    "createdAt": "2026-12-11T17:08:05.257Z",
    "updatedAt": "2026-12-11T17:08:05.257Z"
  },
  {
    "_id": "6b1c2df5f94cd997e1f0724c",
    "conversationId": "ev-mxj8oxyk-a",
    "role": "user",
    "content": "Remind me what we discussed.",
    "__v": 0,
    "createdAt": "2026-12-11T17:08:05.265Z",
    "updatedAt": "2026-12-11T17:08:05.265Z"
  },
  {
    "_id": "6b1c2df5f94cd997e1f0724d",
    "conversationId": "ev-mxj8oxyk-a",
    "role": "assistant",
    "content": "[mock reply] Earlier user messages I can see: \"My preferred language is JavaScri…",
    "__v": 0,
    "createdAt": "2026-12-11T17:08:05.265Z",
    "updatedAt": "2026-12-11T17:08:05.265Z"
  },
  {
    "_id": "6b1c2df5f94cd997e1f07251",
    "conversationId": "ev-mxj8oxyk-b",
    "role": "user",
    "content": "Which language do I prefer?",
    "__v": 0,
    "createdAt": "2026-12-11T17:08:05.267Z",
    "updatedAt": "2026-12-11T17:08:05.267Z"
  },
  {
    "_id": "6b1c2df5f94cd997e1f07252",
    "conversationId": "ev-mxj8oxyk-b",
    "role": "assistant",
    "content": "[mock reply] I see no earlier messages in this conversation. Current question: \"…",
    "__v": 0,
    "createdAt": "2026-12-11T17:08:05.267Z",
    "updatedAt": "2026-12-11T17:08:05.267Z"
  }
]
```

History retrieval: `Message.find({ conversationId }).sort({ createdAt: 1, _id: 1 }).select({ role: 1, content: 1, _id: 0 }).lean()` returns plain `{ role, content }` objects that are placed between the system prompt and the current prompt.

