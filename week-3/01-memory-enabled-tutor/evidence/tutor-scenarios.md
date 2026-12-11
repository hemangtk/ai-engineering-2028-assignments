# Assignment 01 evidence — memory-enabled tutor

> **Real Gemini run** (GEMINI_API_KEY was set). Keys and URI credentials are redacted.

Generated: 2026-12-11T21:19:35.230Z by `npm run evidence`. Synthetic data only.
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
  "response": "Welcome! I am CodeTutor, and I am here to help you learn JavaScript step by step. \n\nWhenever you are ready, let me know what you would like to learn first—like variables, loops, or functions—and we can dive into a small, simple example together!"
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
  "response": "Based on our conversation history, you have not stated a preferred language yet. However, I prefer to use JavaScript for beginners unless you tell me otherwise!"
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
  "response": "Welcome! I am CodeTutor, and I am here to help you learn JavaScript one step at a time. \n\nWhenever you are ready, let me know what topic you would like to start with, or just ask your first question!"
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
  "response": "You prefer JavaScript."
}
```

Model input: 4 messages (history 2) — roles `system,user,assistant,user`
  - user: My preferred language is JavaScript.
  - assistant: Welcome! I am CodeTutor, and I am here to help you learn JavaScript on…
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
  "response": "Welcome! I am CodeTutor, and I am here to help you learn JavaScript step-by-step. \n\nWhenever you are ready, let me know what topic you'd like to start with—like variables, loops, or functions—and we can dive into your first small example!"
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
  "response": "You prefer JavaScript."
}
```

Model input: 4 messages (history 2) — roles `system,user,assistant,user`
  - user: My preferred language is JavaScript.
  - assistant: Welcome! I am CodeTutor, and I am here to help you learn JavaScript st…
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
  "response": "Got it! We will use Python for our examples. \n\nWhat programming concept would you like to learn about today?"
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
  "response": "You prefer Python."
}
```

Model input: 4 messages (history 2) — roles `system,user,assistant,user`
  - user: My preferred language is Python.
  - assistant: Got it! We will use Python for our examples.   What programming concep…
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
  "response": "A closure is a function that remembers the variables outside of it, even after those outer variables have finished running. \n\nHere is a tiny example in JavaScript:\n\n```javascript\nfunction createGreeter(name) {\n  // 'name' is preserved in the closure\n  return function() {\n    console.log(\"Hello, \" + name);\n  };\n}\n\nconst sayHello = createGreeter(\"Alice\");\nsayHello(); // Output: Hello, Alice\n```"
}
```

Model input: 6 messages (history 4) — roles `system,user,assistant,user,assistant,user`
  - user: My preferred language is JavaScript.
  - assistant: Welcome! I am CodeTutor, and I am here to help you learn JavaScript st…
  - user: Which language do I prefer?
  - assistant: You prefer JavaScript.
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
  "response": "Here is an even simpler example in JavaScript:\n\n```javascript\nfunction makeCounter() {\n  let count = 0;\n  return function() {\n    count++;\n    console.log(count);\n  };\n}\n\nconst counter = makeCounter();\ncounter(); // Output: 1\ncounter(); // Output: 2\n```\n\nHere, the inner function remembers and updates the `count` variable, even after `makeCounter` has finished running."
}
```

Model input: 8 messages (history 6) — roles `system,user,assistant,user,assistant,user,assistant,user`
  - user: My preferred language is JavaScript.
  - assistant: Welcome! I am CodeTutor, and I am here to help you learn JavaScript st…
  - user: Which language do I prefer?
  - assistant: You prefer JavaScript.
  - user: Show a tiny closure example in my preferred language.
  - assistant: A closure is a function that remembers the variables outside of it, ev…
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
  "response": "Based on our conversation history, you have not stated your preferred language yet. \n\nHowever, my default is JavaScript! Would you like to try a JavaScript example?"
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
  "response": "You prefer Python."
}
```

Model input: 6 messages (history 4) — roles `system,user,assistant,user,assistant,user`
  - user: My preferred language is Python.
  - assistant: Got it! We will use Python for our examples.   What programming concep…
  - user: Which language do I prefer?
  - assistant: You prefer Python.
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
  - assistant: Got it! We will use Python for our examples.   What programming concep…
  - user: Which language do I prefer?
  - assistant: You prefer Python.
  - user: Remind me which language I prefer.
  - assistant: You prefer Python.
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
  "response": "Based on our conversation history so far, you haven't mentioned a preferred language yet. \n\nHowever, in my instructions, I default to **JavaScript** unless you state otherwise! Would you like to stick with JavaScript or try a different language?"
}
```

Model input: 2 messages (history 0) — roles `system,user`
  - user: Which language do I prefer?

