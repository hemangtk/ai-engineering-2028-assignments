# Assignment 03 evidence — persistent conversation memory

> **Real Gemini run** (GEMINI_API_KEY was set). Keys and URI credentials are redacted.

Generated: 2026-12-11T22:20:35.590Z by `npm run evidence`. Synthetic data only.
Model input traces list roles, message counts and short previews of the synthetic user/assistant messages (system prompt omitted).

Database: MongoDB Atlas (M0, ap-south-1) — cluster `ai-assignments`, database `code_tutor_w3a3` (credentials redacted). Only the run-specific `ev-*` IDs below are created.

## Fresh ID, first successful turn

### A1

```http
POST /api/tutor/chat
{
  "conversationId": "ev-mxjjuug1-a",
  "prompt": "My preferred language is JavaScript. Explain closures briefly."
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "ev-mxjjuug1-a",
  "response": "A closure is a function that remembers and has access to the variables in its outer scope, even after that outer function has finished running. \n\nHere is a small, runnable example:\n\n```javascript\nfunction createGreeter(name) {\n  // 'name' is a variable in the outer scope\n  return function() {\n    console.log(\"Hello, \" + name);\n  };\n}\n\nconst sayHello = createGreeter(\"Alice\");\nsayHello(); // Output: Hello, Alice\n```\n\nEven though `createGreeter` has finished running, the inner function still remembers the `name` variable (\"Alice\") because of a closure!"
}
```

Model input: 2 messages (history 0) — roles `system,user`
  - user: My preferred language is JavaScript. Explain closures briefly.

**DB counts after A1 (expect 1 conversation, 2 messages):** `ev-mxjjuug1-a`: conversations=1, messages=2 · `ev-mxjjuug1-b`: conversations=0, messages=0

## Second turn with the same ID

### A2

```http
POST /api/tutor/chat
{
  "conversationId": "ev-mxjjuug1-a",
  "prompt": "Which language do I prefer?"
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "ev-mxjjuug1-a",
  "response": "You prefer JavaScript."
}
```

Model input: 4 messages (history 2) — roles `system,user,assistant,user`
  - user: My preferred language is JavaScript. Explain closures briefly.
  - assistant: A closure is a function that remembers and has access to the variables…
  - user: Which language do I prefer?

**DB counts after A2 (expect same conversation, 4 messages):** `ev-mxjjuug1-a`: conversations=1, messages=4 · `ev-mxjjuug1-b`: conversations=0, messages=0

## Restart backend and reuse the ID

Mongoose disconnected and reconnected, and a brand-new Express app was created (nothing kept in RAM).

### A3 after restart — history comes from MongoDB

```http
POST /api/tutor/chat
{
  "conversationId": "ev-mxjjuug1-a",
  "prompt": "Remind me what we discussed."
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "ev-mxjjuug1-a",
  "response": "Based on our conversation history, we discussed your preferred language (JavaScript) and I explained what closures are with a small, runnable example."
}
```

Model input: 6 messages (history 4) — roles `system,user,assistant,user,assistant,user`
  - user: My preferred language is JavaScript. Explain closures briefly.
  - assistant: A closure is a function that remembers and has access to the variables…
  - user: Which language do I prefer?
  - assistant: You prefer JavaScript.
  - user: Remind me what we discussed.

## Different ID is isolated

### B1

```http
POST /api/tutor/chat
{
  "conversationId": "ev-mxjjuug1-b",
  "prompt": "Which language do I prefer?"
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "ev-mxjjuug1-b",
  "response": "Based on our conversation history so far, you have not stated a preferred language. By default, I use JavaScript."
}
```

Model input: 2 messages (history 0) — roles `system,user`
  - user: Which language do I prefer?

**DB counts after B1:** `ev-mxjjuug1-a`: conversations=1, messages=6 · `ev-mxjjuug1-b`: conversations=1, messages=2

## List conversations (latest activity first)

### GET /api/conversations

```http
GET /api/conversations
```

Response: **HTTP 200**

```json
[
  {
    "id": "ev-mxjjuug1-b",
    "title": "Which language do I prefer?",
    "updatedAt": "2026-12-11T22:21:13.081Z"
  },
  {
    "id": "ev-mxjjuug1-a",
    "title": "My preferred language is JavaScript. Explain closures briefly.",
    "updatedAt": "2026-12-11T22:21:01.955Z"
  }
]
```

Model input: _no model call_

## Read existing / unknown conversation

### Existing conversation (chronological)

```http
GET /api/conversations/ev-mxjjuug1-a/messages
```

Response: **HTTP 200**

```json
{
  "conversationId": "ev-mxjjuug1-a",
  "messages": [
    {
      "role": "user",
      "content": "My preferred language is JavaScript. Explain closures briefly."
    },
    {
      "role": "assistant",
      "content": "A closure is a function that remembers and has access to the variables in its outer scope, even after that outer function has finished running. \n\nHere is a small, runnable example:\n\n```javascript\nfunction createGreeter(name) {\n  // 'name' is a variable in the outer scope\n  return function() {\n    console.log(\"Hello, \" + name);\n  };\n}\n\nconst sayHello = createGreeter(\"Alice\");\nsayHello(); // Output: Hello, Alice\n```\n\nEven though `createGreeter` has finished running, the inner function still remembers the `name` variable (\"Alice\") because of a closure!"
    },
    {
      "role": "user",
      "content": "Which language do I prefer?"
    },
    {
      "role": "assistant",
      "content": "You prefer JavaScript."
    },
    {
      "role": "user",
      "content": "Remind me what we discussed."
    },
    {
      "role": "assistant",
      "content": "Based on our conversation history, we discussed your preferred language (JavaScript) and I explained what closures are with a small, runnable example."
    }
  ]
}
```

Model input: _no model call_

### Unknown conversation

```http
GET /api/conversations/ev-mxjjuug1-unknown/messages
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
  "conversationId": "ev-mxjjuug1-a",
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
  "conversationId": "ev-mxjjuug1-a",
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
  - assistant: A closure is a function that remembers and has access to the variables…
  - user: Which language do I prefer?
  - assistant: You prefer JavaScript.
  - user: Remind me what we discussed.
  - assistant: Based on our conversation history, we discussed your preferred languag…
  - user: This turn must not be stored.

**DB counts after the failed call (A still 6 messages):** `ev-mxjjuug1-a`: conversations=1, messages=6 · `ev-mxjjuug1-b`: conversations=1, messages=2

## Database unavailable — controlled 500

### A5 while MongoDB is disconnected

```http
POST /api/tutor/chat
{
  "conversationId": "ev-mxjjuug1-a",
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
    "_id": "ev-mxjjuug1-b",
    "__v": 0,
    "createdAt": "2026-12-11T22:21:13.081Z",
    "title": "Which language do I prefer?",
    "updatedAt": "2026-12-11T22:21:13.081Z"
  },
  {
    "_id": "ev-mxjjuug1-a",
    "__v": 0,
    "createdAt": "2026-12-11T22:20:37.425Z",
    "title": "My preferred language is JavaScript. Explain closures briefly.",
    "updatedAt": "2026-12-11T22:21:01.955Z"
  }
]
```

Message documents (content shortened):

```json
[
  {
    "_id": "6b1c7735ea1cf03cb2537676",
    "conversationId": "ev-mxjjuug1-a",
    "role": "user",
    "content": "My preferred language is JavaScript. Explain closures briefly.",
    "__v": 0,
    "createdAt": "2026-12-11T22:20:37.492Z",
    "updatedAt": "2026-12-11T22:20:37.492Z"
  },
  {
    "_id": "6b1c7735ea1cf03cb2537677",
    "conversationId": "ev-mxjjuug1-a",
    "role": "assistant",
    "content": "A closure is a function that remembers and has access to the variables in its ou…",
    "__v": 0,
    "createdAt": "2026-12-11T22:20:37.492Z",
    "updatedAt": "2026-12-11T22:20:37.492Z"
  },
  {
    "_id": "6b1c7741ea1cf03cb253767f",
    "conversationId": "ev-mxjjuug1-a",
    "role": "user",
    "content": "Which language do I prefer?",
    "__v": 0,
    "createdAt": "2026-12-11T22:20:49.261Z",
    "updatedAt": "2026-12-11T22:20:49.261Z"
  },
  {
    "_id": "6b1c7741ea1cf03cb2537680",
    "conversationId": "ev-mxjjuug1-a",
    "role": "assistant",
    "content": "You prefer JavaScript.",
    "__v": 0,
    "createdAt": "2026-12-11T22:20:49.261Z",
    "updatedAt": "2026-12-11T22:20:49.261Z"
  },
  {
    "_id": "6b1c774dea1cf03cb253768a",
    "conversationId": "ev-mxjjuug1-a",
    "role": "user",
    "content": "Remind me what we discussed.",
    "__v": 0,
    "createdAt": "2026-12-11T22:21:01.982Z",
    "updatedAt": "2026-12-11T22:21:01.982Z"
  },
  {
    "_id": "6b1c774dea1cf03cb253768b",
    "conversationId": "ev-mxjjuug1-a",
    "role": "assistant",
    "content": "Based on our conversation history, we discussed your preferred language (JavaScr…",
    "__v": 0,
    "createdAt": "2026-12-11T22:21:01.982Z",
    "updatedAt": "2026-12-11T22:21:01.982Z"
  },
  {
    "_id": "6b1c7759ea1cf03cb253768f",
    "conversationId": "ev-mxjjuug1-b",
    "role": "user",
    "content": "Which language do I prefer?",
    "__v": 0,
    "createdAt": "2026-12-11T22:21:13.143Z",
    "updatedAt": "2026-12-11T22:21:13.143Z"
  },
  {
    "_id": "6b1c7759ea1cf03cb2537690",
    "conversationId": "ev-mxjjuug1-b",
    "role": "assistant",
    "content": "Based on our conversation history so far, you have not stated a preferred langua…",
    "__v": 0,
    "createdAt": "2026-12-11T22:21:13.143Z",
    "updatedAt": "2026-12-11T22:21:13.143Z"
  }
]
```

History retrieval: `Message.find({ conversationId }).sort({ createdAt: 1, _id: 1 }).select({ role: 1, content: 1, _id: 0 }).lean()` returns plain `{ role, content }` objects that are placed between the system prompt and the current prompt.

