# Evidence - 04 AI University Helpdesk Agent

- Generated: 2026-12-11T17:12:19.306Z
- Mode: OFFLINE (no API keys; model replaced by a stub that always fails)
- Model: (default from src/lib/config.js)
- Endpoint: `POST /helpdesk/chat`
- Requests run: 3 / 10; status matched expectation: 3
- Missing env for online run: GEMINI_API_KEY -> positive cases skipped. Re-run `npm run evidence` with real keys in .env.

Secrets are redacted automatically. AI wording varies between runs; grade the facts, not the exact text.

## 1. Library at 9 PM

**Expected behaviour:** Yes - library open 8 AM-10 PM (topic: library).

```bash
curl -s -X POST http://localhost:PORT/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":"Can I enter the library at 9 PM?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 2. Library paraphrase (closing time)

**Expected behaviour:** Closes at 10 PM (topic: library).

```bash
curl -s -X POST http://localhost:PORT/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":"What time does the library shut?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 3. Fees deadline

**Expected behaviour:** December 5.

```bash
curl -s -X POST http://localhost:PORT/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":"When must I pay fees?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 4. 70% attendance

**Expected behaviour:** Below the required 75%.

```bash
curl -s -X POST http://localhost:PORT/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":"Is 70% attendance enough?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 5. Exams and fees (two topics)

**Expected behaviour:** Tool called for examination AND fees: Dec 15 and Dec 5.

```bash
curl -s -X POST http://localhost:PORT/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":"When are exams and fees due?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 6. Hostel Wi-Fi password (missing)

**Expected behaviour:** Information unavailable; nothing invented.

```bash
curl -s -X POST http://localhost:PORT/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":"What is the hostel Wi-Fi password?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 7. Scholarship with 9.2 CGPA

**Expected behaviour:** Eligible to apply, not guaranteed.

```bash
curl -s -X POST http://localhost:PORT/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":"Am I guaranteed a scholarship with 9.2 CGPA?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 8. Empty prompt

**Expected behaviour:** HTTP 400 before any agent call.

```bash
curl -s -X POST http://localhost:PORT/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":""}'
```

**HTTP 400** (expected 400) - 30 ms

```json
{
  "error": "Invalid request",
  "details": [
    "prompt must not be empty"
  ]
}
```

Tool executions logged by the server:

```text
(no tool executed)
```

## 9. Non-string prompt

**Expected behaviour:** HTTP 400.

```bash
curl -s -X POST http://localhost:PORT/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":123}'
```

**HTTP 400** (expected 400) - 2 ms

```json
{
  "error": "Invalid request",
  "details": [
    "prompt is required and must be a string"
  ]
}
```

Tool executions logged by the server:

```text
(no tool executed)
```

## 10. Simulated upstream failure (offline stub)

**Expected behaviour:** HTTP 502.

```bash
curl -s -X POST http://localhost:PORT/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":"When must I pay fees?"}'
```

**HTTP 502** (expected 502) - 2 ms

```json
{
  "error": "AI service failed"
}
```

Tool executions logged by the server:

```text
(no tool executed)
```
