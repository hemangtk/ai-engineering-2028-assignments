# Assignment 01 evidence — memory-enabled tutor

> **Mock model run (no GEMINI_API_KEY) — replace with a real-key run.** Assistant text below comes from a fake model that only reports which earlier messages it received; application behaviour (status codes, history selection, storage) is real.

Generated: 2026-12-11T17:07:26.509Z by `npm run evidence`. Synthetic data only.
Model input traces list roles, message counts and short previews of the synthetic user/assistant messages (system prompt omitted).

## Stage 1 — stateless (system + current prompt only)

### Stateless 1: state a preference

```http
POST /api/stages/stateless/chat
{
  "prompt": "My preferred language is JavaScript."
}
```

Response: **HTTP 200**

```json
{
  "response": "[mock reply] I see no earlier messages in this conversation. Current question: \"My preferred language is JavaScript.\""
}
```

Model input: 2 messages (history 0) — roles `system,user`
  - user: My preferred language is JavaScript.

### Stateless 2: follow-up cannot see the previous turn

```http
POST /api/stages/stateless/chat
{
  "prompt": "Which language do I prefer?"
}
```

Response: **HTTP 200**

```json
{
  "response": "[mock reply] I see no earlier messages in this conversation. Current question: \"Which language do I prefer?\""
}
```

Model input: 2 messages (history 0) — roles `system,user`
  - user: Which language do I prefer?

## Stage 2 — one global array (shared-history leak)

### Array: chat-a states JavaScript

```http
POST /api/stages/array/chat
{
  "conversationId": "chat-a",
  "prompt": "My preferred language is JavaScript."
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "chat-a",
  "response": "[mock reply] I see no earlier messages in this conversation. Current question: \"My preferred language is JavaScript.\""
}
```

Model input: 2 messages (history 0) — roles `system,user`
  - user: My preferred language is JavaScript.

### Array: chat-b asks — LEAK, receives chat-a's message

```http
POST /api/stages/array/chat
{
  "conversationId": "chat-b",
  "prompt": "Which language do I prefer?"
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "chat-b",
  "response": "[mock reply] Earlier user messages I can see: \"My preferred language is JavaScript.\". Current question: \"Which language do I prefer?\""
}
```

Model input: 4 messages (history 2) — roles `system,user,assistant,user`
  - user: My preferred language is JavaScript.
  - assistant: [mock reply] I see no earlier messages in this conversation. Current q…
  - user: Which language do I prefer?

## Stage 3 — Map keyed by conversationId (final)

### A1: chat-a states JavaScript

```http
POST /api/tutor/chat
{
  "conversationId": "chat-a",
  "prompt": "My preferred language is JavaScript."
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "chat-a",
  "response": "[mock reply] I see no earlier messages in this conversation. Current question: \"My preferred language is JavaScript.\""
}
```

Model input: 2 messages (history 0) — roles `system,user`
  - user: My preferred language is JavaScript.

### A2: chat-a recalls (history = A only)

```http
POST /api/tutor/chat
{
  "conversationId": "chat-a",
  "prompt": "Which language do I prefer?"
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "chat-a",
  "response": "[mock reply] Earlier user messages I can see: \"My preferred language is JavaScript.\". Current question: \"Which language do I prefer?\""
}
```

Model input: 4 messages (history 2) — roles `system,user,assistant,user`
  - user: My preferred language is JavaScript.
  - assistant: [mock reply] I see no earlier messages in this conversation. Current q…
  - user: Which language do I prefer?

### B1: chat-b states Python

```http
POST /api/tutor/chat
{
  "conversationId": "chat-b",
  "prompt": "My preferred language is Python."
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "chat-b",
  "response": "[mock reply] I see no earlier messages in this conversation. Current question: \"My preferred language is Python.\""
}
```

Model input: 2 messages (history 0) — roles `system,user`
  - user: My preferred language is Python.

### B2: chat-b recalls Python, never sees A

```http
POST /api/tutor/chat
{
  "conversationId": "chat-b",
  "prompt": "Which language do I prefer?"
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "chat-b",
  "response": "[mock reply] Earlier user messages I can see: \"My preferred language is Python.\". Current question: \"Which language do I prefer?\""
}
```

Model input: 4 messages (history 2) — roles `system,user,assistant,user`
  - user: My preferred language is Python.
  - assistant: [mock reply] I see no earlier messages in this conversation. Current q…
  - user: Which language do I prefer?

### A3: simplify the previous example (uses previous assistant message)

```http
POST /api/tutor/chat
{
  "conversationId": "chat-a",
  "prompt": "Show a tiny closure example in my preferred language."
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "chat-a",
  "response": "[mock reply] Earlier user messages I can see: \"My preferred language is JavaScript.\"; \"Which language do I prefer?\". Current question: \"Show a tiny closure example in my preferred language.\""
}
```

Model input: 6 messages (history 4) — roles `system,user,assistant,user,assistant,user`
  - user: My preferred language is JavaScript.
  - assistant: [mock reply] I see no earlier messages in this conversation. Current q…
  - user: Which language do I prefer?
  - assistant: [mock reply] Earlier user messages I can see: "My preferred language i…
  - user: Show a tiny closure example in my preferred language.

### A4: follow-up

```http
POST /api/tutor/chat
{
  "conversationId": "chat-a",
  "prompt": "Simplify the previous example."
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "chat-a",
  "response": "[mock reply] Earlier user messages I can see: \"My preferred language is JavaScript.\"; \"Which language do I prefer?\"; \"Show a tiny closure example in my preferred langua…\". Current question: \"Simplify the previous example.\""
}
```

Model input: 8 messages (history 6) — roles `system,user,assistant,user,assistant,user,assistant,user`
  - user: My preferred language is JavaScript.
  - assistant: [mock reply] I see no earlier messages in this conversation. Current q…
  - user: Which language do I prefer?
  - assistant: [mock reply] Earlier user messages I can see: "My preferred language i…
  - user: Show a tiny closure example in my preferred language.
  - assistant: [mock reply] Earlier user messages I can see: "My preferred language i…
  - user: Simplify the previous example.

## Clear one conversation

### DELETE chat-a

```http
DELETE /api/tutor/conversations/chat-a
```

Response: **HTTP 204**

Model input: _no model call_

### chat-a after clear starts with empty history

```http
POST /api/tutor/chat
{
  "conversationId": "chat-a",
  "prompt": "Which language do I prefer?"
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "chat-a",
  "response": "[mock reply] I see no earlier messages in this conversation. Current question: \"Which language do I prefer?\""
}
```

Model input: 2 messages (history 0) — roles `system,user`
  - user: Which language do I prefer?

### chat-b unaffected by clearing chat-a

```http
POST /api/tutor/chat
{
  "conversationId": "chat-b",
  "prompt": "Remind me which language I prefer."
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "chat-b",
  "response": "[mock reply] Earlier user messages I can see: \"My preferred language is Python.\"; \"Which language do I prefer?\". Current question: \"Remind me which language I prefer.\""
}
```

Model input: 6 messages (history 4) — roles `system,user,assistant,user,assistant,user`
  - user: My preferred language is Python.
  - assistant: [mock reply] I see no earlier messages in this conversation. Current q…
  - user: Which language do I prefer?
  - assistant: [mock reply] Earlier user messages I can see: "My preferred language i…
  - user: Remind me which language I prefer.

## Invalid input (400, no model call)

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

### Invalid ID characters

```http
POST /api/tutor/chat
{
  "conversationId": "bad id!",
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

### Empty prompt

```http
POST /api/tutor/chat
{
  "conversationId": "chat-a",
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

## Model failure (simulated provider error)

### chat-b while the provider fails

```http
POST /api/tutor/chat
{
  "conversationId": "chat-b",
  "prompt": "This turn should not be stored."
}
```

Response: **HTTP 502**

```json
{
  "error": "AI service failed"
}
```

Model input: 8 messages (history 6) — roles `system,user,assistant,user,assistant,user,assistant,user`
  - user: My preferred language is Python.
  - assistant: [mock reply] I see no earlier messages in this conversation. Current q…
  - user: Which language do I prefer?
  - assistant: [mock reply] Earlier user messages I can see: "My preferred language i…
  - user: Remind me which language I prefer.
  - assistant: [mock reply] Earlier user messages I can see: "My preferred language i…
  - user: This turn should not be stored.

Stored chat-b messages before: 6, after: 6 (unchanged).

## Restart (simulated)

The Map lives in process RAM. Clearing it is what a process restart does; a real restart must be shown manually (stop/start `npm run dev`).

### chat-b after restart has no history

```http
POST /api/tutor/chat
{
  "conversationId": "chat-b",
  "prompt": "Which language do I prefer?"
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "chat-b",
  "response": "[mock reply] I see no earlier messages in this conversation. Current question: \"Which language do I prefer?\""
}
```

Model input: 2 messages (history 0) — roles `system,user`
  - user: Which language do I prefer?

