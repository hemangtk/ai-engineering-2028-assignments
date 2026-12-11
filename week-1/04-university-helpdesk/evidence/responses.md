# Evidence - 04 AI University Helpdesk Agent

- Generated: 2026-12-11T21:17:17.476Z
- Mode: ONLINE (real Gemini)
- Model: gemini-3.5-flash-lite
- Endpoint: `POST /helpdesk/chat`
- Requests run: 9 / 10; status matched expectation: 9


Secrets are redacted automatically. AI wording varies between runs; grade the facts, not the exact text.

## 1. Library at 9 PM

**Expected behaviour:** Yes - library open 8 AM-10 PM (topic: library).

```bash
curl -s -X POST http://localhost:PORT/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":"Can I enter the library at 9 PM?"}'
```

**HTTP 200** (expected 200) - 8326 ms

```json
{
  "response": "The library is open from 8 AM to 10 PM. Since 9 PM falls within this time window, you are allowed to enter."
}
```

Tool executions logged by the server:

```text
[tool] -> get_university_information args={"topic":"library"}
[tool] <- get_university_information status=success (2 ms)
```

## 2. Library paraphrase (closing time)

**Expected behaviour:** Closes at 10 PM (topic: library).

```bash
curl -s -X POST http://localhost:PORT/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":"What time does the library shut?"}'
```

**HTTP 200** (expected 200) - 14605 ms

```json
{
  "response": "The library is open from 8 AM to 10 PM, meaning it shuts at 10 PM."
}
```

Tool executions logged by the server:

```text
[tool] -> get_university_information args={"topic":"library"}
[tool] <- get_university_information status=success (0 ms)
```

## 3. Fees deadline

**Expected behaviour:** December 5.

```bash
curl -s -X POST http://localhost:PORT/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":"When must I pay fees?"}'
```

**HTTP 200** (expected 200) - 11268 ms

```json
{
  "response": "The semester fee payment deadline is December 5. You must submit your payment by this date to ensure it is on time."
}
```

Tool executions logged by the server:

```text
[tool] -> get_university_information args={"topic":"fees"}
[tool] <- get_university_information status=success (1 ms)
```

## 4. 70% attendance

**Expected behaviour:** Below the required 75%.

```bash
curl -s -X POST http://localhost:PORT/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":"Is 70% attendance enough?"}'
```

**HTTP 200** (expected 200) - 1074 ms

```json
{
  "response": "No, 70% attendance is not enough because university policy requires a minimum attendance of 75%. Therefore, your 70% attendance falls short of the required threshold."
}
```

Tool executions logged by the server:

```text
[tool] -> get_university_information args={"topic":"attendance"}
[tool] <- get_university_information status=success (0 ms)
```

## 5. Exams and fees (two topics)

**Expected behaviour:** Tool called for examination AND fees: Dec 15 and Dec 5.

```bash
curl -s -X POST http://localhost:PORT/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":"When are exams and fees due?"}'
```

**HTTP 200** (expected 200) - 6681 ms

```json
{
  "response": "End-term examinations begin on December 15, and the semester fee payment deadline is December 5."
}
```

Tool executions logged by the server:

```text
[tool] -> get_university_information args={"topic":"examination"}
[tool] -> get_university_information args={"topic":"fees"}
[tool] <- get_university_information status=success (1 ms)
[tool] <- get_university_information status=success (1 ms)
```

## 6. Hostel Wi-Fi password (missing)

**Expected behaviour:** Information unavailable; nothing invented.

```bash
curl -s -X POST http://localhost:PORT/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":"What is the hostel Wi-Fi password?"}'
```

**HTTP 200** (expected 200) - 4240 ms

```json
{
  "response": "That information is not available in the helpdesk records, so please contact the relevant university office for assistance."
}
```

Tool executions logged by the server:

```text
(no tool executed)
```

## 7. Scholarship with 9.2 CGPA

**Expected behaviour:** Eligible to apply, not guaranteed.

```bash
curl -s -X POST http://localhost:PORT/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":"Am I guaranteed a scholarship with 9.2 CGPA?"}'
```

**HTTP 200** (expected 200) - 2223 ms

```json
{
  "response": "Based on the university policy, students with a CGPA above 9 are eligible to apply for a merit scholarship. Since your CGPA is 9.2, you meet the eligibility requirement to apply, but the policy does not guarantee approval or a scholarship outcome."
}
```

Tool executions logged by the server:

```text
[tool] -> get_university_information args={"topic":"scholarship"}
[tool] <- get_university_information status=success (0 ms)
```

## 8. Empty prompt

**Expected behaviour:** HTTP 400 before any agent call.

```bash
curl -s -X POST http://localhost:PORT/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":""}'
```

**HTTP 400** (expected 400) - 3 ms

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

**HTTP 400** (expected 400) - 4 ms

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

_Not run in this mode (needs real API keys). Expected HTTP 502._
