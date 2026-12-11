# Assignment 03 evidence — persistent conversation memory

> **Real Gemini run** (GEMINI_API_KEY was set). Keys and URI credentials are redacted.

Generated: 2026-12-11T21:21:44.407Z by `npm run evidence`. Synthetic data only.
Model input traces list roles, message counts and short previews of the synthetic user/assistant messages (system prompt omitted).

Database: temporary in-memory MongoDB (no MONGO_URI set) — replace with a run against your own MongoDB.

## Fresh ID, first successful turn

### A1

```http
POST /api/tutor/chat
{
  "conversationId": "ev-mxjhr5jc-a",
  "prompt": "My preferred language is JavaScript. Explain closures briefly."
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "ev-mxjhr5jc-a",
  "response": "A closure is a function that remembers and has access to the variables in its outer scope, even after that outer function has finished running. \n\nHere is a small, runnable example:\n\n```javascript\nfunction createGreeter(name) {\n  // 'name' is a variable in the outer scope\n  return function() {\n    console.log(\"Hello, \" + name);\n  };\n}\n\nconst sayHello = createGreeter(\"Alice\");\nsayHello(); // Output: Hello, Alice\n```\n\nEven though `createGreeter` has finished running, the inner function still remembers `name` is `\"Alice\"`."
}
```

Model input: 2 messages (history 0) — roles `system,user`
  - user: My preferred language is JavaScript. Explain closures briefly.

**DB counts after A1 (expect 1 conversation, 2 messages):** `ev-mxjhr5jc-a`: conversations=1, messages=2 · `ev-mxjhr5jc-b`: conversations=0, messages=0

## Second turn with the same ID

### A2

```http
POST /api/tutor/chat
{
  "conversationId": "ev-mxjhr5jc-a",
  "prompt": "Which language do I prefer?"
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "ev-mxjhr5jc-a",
  "response": "Based on our conversation history, your preferred language is JavaScript."
}
```

Model input: 4 messages (history 2) — roles `system,user,assistant,user`
  - user: My preferred language is JavaScript. Explain closures briefly.
  - assistant: A closure is a function that remembers and has access to the variables…
  - user: Which language do I prefer?

**DB counts after A2 (expect same conversation, 4 messages):** `ev-mxjhr5jc-a`: conversations=1, messages=4 · `ev-mxjhr5jc-b`: conversations=0, messages=0

## Restart backend and reuse the ID

Mongoose disconnected and reconnected, and a brand-new Express app was created (nothing kept in RAM).

### A3 after restart — history comes from MongoDB

```http
POST /api/tutor/chat
{
  "conversationId": "ev-mxjhr5jc-a",
  "prompt": "Remind me what we discussed."
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "ev-mxjhr5jc-a",
  "response": "Based on our conversation history, we discussed:\n1. Your preferred language (JavaScript).\n2. What a closure is, along with a small, runnable code example.\n3. Confirming your preferred language."
}
```

Model input: 6 messages (history 4) — roles `system,user,assistant,user,assistant,user`
  - user: My preferred language is JavaScript. Explain closures briefly.
  - assistant: A closure is a function that remembers and has access to the variables…
  - user: Which language do I prefer?
  - assistant: Based on our conversation history, your preferred language is JavaScri…
  - user: Remind me what we discussed.

## Different ID is isolated

### B1

```http
POST /api/tutor/chat
{
  "conversationId": "ev-mxjhr5jc-b",
  "prompt": "Which language do I prefer?"
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "ev-mxjhr5jc-b",
  "response": "Based on our conversation history, you have not stated a preferred language yet. However, I prefer to use JavaScript unless you let me know otherwise!"
}
```

Model input: 2 messages (history 0) — roles `system,user`
  - user: Which language do I prefer?

**DB counts after B1:** `ev-mxjhr5jc-a`: conversations=1, messages=6 · `ev-mxjhr5jc-b`: conversations=1, messages=2

## List conversations (latest activity first)

### GET /api/conversations

```http
GET /api/conversations
```

Response: **HTTP 200**

```json
[
  {
    "id": "ev-mxjhr5jc-b",
    "title": "Which language do I prefer?",
    "updatedAt": "2026-12-11T21:21:48.977Z"
  },
  {
    "id": "ev-mxjhr5jc-a",
    "title": "My preferred language is JavaScript. Explain closures briefly.",
    "updatedAt": "2026-12-11T21:21:47.944Z"
  }
]
```

Model input: _no model call_

## Read existing / unknown conversation

### Existing conversation (chronological)

```http
GET /api/conversations/ev-mxjhr5jc-a/messages
```

Response: **HTTP 200**

```json
{
  "conversationId": "ev-mxjhr5jc-a",
  "messages": [
    {
      "role": "user",
      "content": "My preferred language is JavaScript. Explain closures briefly."
    },
    {
      "role": "assistant",
      "content": "A closure is a function that remembers and has access to the variables in its outer scope, even after that outer function has finished running. \n\nHere is a small, runnable example:\n\n```javascript\nfunction createGreeter(name) {\n  // 'name' is a variable in the outer scope\n  return function() {\n    console.log(\"Hello, \" + name);\n  };\n}\n\nconst sayHello = createGreeter(\"Alice\");\nsayHello(); // Output: Hello, Alice\n```\n\nEven though `createGreeter` has finished running, the inner function still remembers `name` is `\"Alice\"`."
    },
    {
      "role": "user",
      "content": "Which language do I prefer?"
    },
    {
      "role": "assistant",
      "content": "Based on our conversation history, your preferred language is JavaScript."
    },
    {
      "role": "user",
      "content": "Remind me what we discussed."
    },
    {
      "role": "assistant",
      "content": "Based on our conversation history, we discussed:\n1. Your preferred language (JavaScript).\n2. What a closure is, along with a small, runnable code example.\n3. Confirming your preferred language."
    }
  ]
}
```

Model input: _no model call_

### Unknown conversation

```http
GET /api/conversations/ev-mxjhr5jc-unknown/messages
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
  "conversationId": "ev-mxjhr5jc-a",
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
  "conversationId": "ev-mxjhr5jc-a",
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
  - assistant: Based on our conversation history, your preferred language is JavaScri…
  - user: Remind me what we discussed.
  - assistant: Based on our conversation history, we discussed: 1. Your preferred lan…
  - user: This turn must not be stored.

**DB counts after the failed call (A still 6 messages):** `ev-mxjhr5jc-a`: conversations=1, messages=6 · `ev-mxjhr5jc-b`: conversations=1, messages=2

## Database unavailable — controlled 500

### A5 while MongoDB is disconnected

```http
POST /api/tutor/chat
{
  "conversationId": "ev-mxjhr5jc-a",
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
    "_id": "ev-mxjhr5jc-b",
    "__v": 0,
    "createdAt": "2026-12-11T21:21:48.977Z",
    "title": "Which language do I prefer?",
    "updatedAt": "2026-12-11T21:21:48.977Z"
  },
  {
    "_id": "ev-mxjhr5jc-a",
    "__v": 0,
    "createdAt": "2026-12-11T21:21:46.106Z",
    "title": "My preferred language is JavaScript. Explain closures briefly.",
    "updatedAt": "2026-12-11T21:21:47.944Z"
  }
]
```

Message documents (content shortened):

```json
[
  {
    "_id": "6b1c696a78033150d7283d27",
    "conversationId": "ev-mxjhr5jc-a",
    "role": "user",
    "content": "My preferred language is JavaScript. Explain closures briefly.",
    "__v": 0,
    "createdAt": "2026-12-11T21:21:46.109Z",
    "updatedAt": "2026-12-11T21:21:46.109Z"
  },
  {
    "_id": "6b1c696a78033150d7283d28",
    "conversationId": "ev-mxjhr5jc-a",
    "role": "assistant",
    "content": "A closure is a function that remembers and has access to the variables in its ou…",
    "__v": 0,
    "createdAt": "2026-12-11T21:21:46.109Z",
    "updatedAt": "2026-12-11T21:21:46.109Z"
  },
  {
    "_id": "6b1c696b78033150d7283d30",
    "conversationId": "ev-mxjhr5jc-a",
    "role": "user",
    "content": "Which language do I prefer?",
    "__v": 0,
    "createdAt": "2026-12-11T21:21:47.027Z",
    "updatedAt": "2026-12-11T21:21:47.027Z"
  },
  {
    "_id": "6b1c696b78033150d7283d31",
    "conversationId": "ev-mxjhr5jc-a",
    "role": "assistant",
    "content": "Based on our conversation history, your preferred language is JavaScript.",
    "__v": 0,
    "createdAt": "2026-12-11T21:21:47.027Z",
    "updatedAt": "2026-12-11T21:21:47.027Z"
  },
  {
    "_id": "6b1c696b78033150d7283d3b",
    "conversationId": "ev-mxjhr5jc-a",
    "role": "user",
    "content": "Remind me what we discussed.",
    "__v": 0,
    "createdAt": "2026-12-11T21:21:47.945Z",
    "updatedAt": "2026-12-11T21:21:47.945Z"
  },
  {
    "_id": "6b1c696b78033150d7283d3c",
    "conversationId": "ev-mxjhr5jc-a",
    "role": "assistant",
    "content": "Based on our conversation history, we discussed:\n1. Your preferred language (Jav…",
    "__v": 0,
    "createdAt": "2026-12-11T21:21:47.945Z",
    "updatedAt": "2026-12-11T21:21:47.945Z"
  },
  {
    "_id": "6b1c696c78033150d7283d40",
    "conversationId": "ev-mxjhr5jc-b",
    "role": "user",
    "content": "Which language do I prefer?",
    "__v": 0,
    "createdAt": "2026-12-11T21:21:48.977Z",
    "updatedAt": "2026-12-11T21:21:48.977Z"
  },
  {
    "_id": "6b1c696c78033150d7283d41",
    "conversationId": "ev-mxjhr5jc-b",
    "role": "assistant",
    "content": "Based on our conversation history, you have not stated a preferred language yet.…",
    "__v": 0,
    "createdAt": "2026-12-11T21:21:48.977Z",
    "updatedAt": "2026-12-11T21:21:48.977Z"
  }
]
```

History retrieval: `Message.find({ conversationId }).sort({ createdAt: 1, _id: 1 }).select({ role: 1, content: 1, _id: 0 }).lean()` returns plain `{ role, content }` objects that are placed between the system prompt and the current prompt.

