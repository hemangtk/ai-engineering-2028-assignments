# Assignment 02 evidence — multi-conversation chat (server side)

> **Real Gemini run** (GEMINI_API_KEY was set). Keys and URI credentials are redacted.

Generated: 2026-12-11T21:21:20.138Z by `npm run evidence`. Synthetic data only.
Model input traces list roles, message counts and short previews of the synthetic user/assistant messages (system prompt omitted).

Chat A ID: `0cd644e9-9e58-4fd4-b87d-f85fff6322ef`  
Chat B ID: `067c66c3-d753-4d92-8541-abc155ffd928` (random per run)

## Chat A — two messages, same UUID

### A1

```http
POST /api/tutor/chat
{
  "conversationId": "0cd644e9-9e58-4fd4-b87d-f85fff6322ef",
  "prompt": "My preferred language is JavaScript."
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "0cd644e9-9e58-4fd4-b87d-f85fff6322ef",
  "response": "Welcome! I am CodeTutor, and I am here to help you learn programming. \n\nSince your preferred language is JavaScript, we will use it for our examples. \n\nWhat would you like to learn first? You can ask me about variables, loops, functions, or anything else you are curious about!"
}
```

Model input: 2 messages (history 0) — roles `system,user`
  - user: My preferred language is JavaScript.

### A2 (same ID as A1)

```http
POST /api/tutor/chat
{
  "conversationId": "0cd644e9-9e58-4fd4-b87d-f85fff6322ef",
  "prompt": "Which language do I prefer?"
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "0cd644e9-9e58-4fd4-b87d-f85fff6322ef",
  "response": "You prefer JavaScript."
}
```

Model input: 4 messages (history 2) — roles `system,user,assistant,user`
  - user: My preferred language is JavaScript.
  - assistant: Welcome! I am CodeTutor, and I am here to help you learn programming. …
  - user: Which language do I prefer?

## Chat B — new ID, blank history

### B1: question that refers only to A

```http
POST /api/tutor/chat
{
  "conversationId": "067c66c3-d753-4d92-8541-abc155ffd928",
  "prompt": "Which language did I say I prefer?"
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "067c66c3-d753-4d92-8541-abc155ffd928",
  "response": "Based on our conversation history, you have not stated a preferred language yet. However, by default, I prefer JavaScript!"
}
```

Model input: 2 messages (history 0) — roles `system,user`
  - user: Which language did I say I prefer?

## Switch back to A — follow-up uses A's ID and history

### A3

```http
POST /api/tutor/chat
{
  "conversationId": "0cd644e9-9e58-4fd4-b87d-f85fff6322ef",
  "prompt": "Give me a one-line example in that language."
}
```

Response: **HTTP 200**

```json
{
  "conversationId": "0cd644e9-9e58-4fd4-b87d-f85fff6322ef",
  "response": "Here is a simple one-line example in JavaScript that prints a message to the screen:\n\n```javascript\nconsole.log(\"Hello, World!\");\n```"
}
```

Model input: 6 messages (history 4) — roles `system,user,assistant,user,assistant,user`
  - user: My preferred language is JavaScript.
  - assistant: Welcome! I am CodeTutor, and I am here to help you learn programming. …
  - user: Which language do I prefer?
  - assistant: You prefer JavaScript.
  - user: Give me a one-line example in that language.

## Failed request (simulated provider error) — client shows an error, no reply

### A4 while the provider fails

```http
POST /api/tutor/chat
{
  "conversationId": "0cd644e9-9e58-4fd4-b87d-f85fff6322ef",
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
  - assistant: Welcome! I am CodeTutor, and I am here to help you learn programming. …
  - user: Which language do I prefer?
  - assistant: You prefer JavaScript.
  - user: Give me a one-line example in that language.
  - assistant: Here is a simple one-line example in JavaScript that prints a message …
  - user: This should fail.

Server-side history for chat A before: 6, after: 6 (unchanged). The React client marks the question "Not delivered" and shows the error text; it never inserts an assistant bubble.

## Invalid input

### Empty prompt (the UI also disables Send)

```http
POST /api/tutor/chat
{
  "conversationId": "0cd644e9-9e58-4fd4-b87d-f85fff6322ef",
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
DELETE /api/tutor/conversations/067c66c3-d753-4d92-8541-abc155ffd928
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

