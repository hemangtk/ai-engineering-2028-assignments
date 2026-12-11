# Evidence - 03 AI Career Research Assistant

- Generated: 2026-12-11T17:11:57.358Z
- Mode: OFFLINE (no API keys; model replaced by a stub that always fails)
- Model: (default from src/lib/config.js)
- Endpoint: `POST /career/analyze`
- Requests run: 4 / 9; status matched expectation: 4
- Missing env for online run: GEMINI_API_KEY, TAVILY_API_KEY -> positive cases skipped. Re-run `npm run evidence` with real keys in .env.

Secrets are redacted automatically. AI wording varies between runs; grade the facts, not the exact text.

## 1. Backend role, Node.js skills (India)

**Expected behaviour:** Backend-specific roadmap; tavily_search executed; real source URLs.

```bash
curl -s -X POST http://localhost:PORT/career/analyze -H "Content-Type: application/json" -d '{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 2. Frontend role, React skills

**Expected behaviour:** Frontend-specific roadmap.

```bash
curl -s -X POST http://localhost:PORT/career/analyze -H "Content-Type: application/json" -d '{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","JavaScript","React"],"experienceLevel":"Fresher","location":"India"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 3. AI Engineer, no AI skills (empty array)

**Expected behaviour:** Beginner-friendly plan.

```bash
curl -s -X POST http://localhost:PORT/career/analyze -H "Content-Type: application/json" -d '{"targetRole":"AI Engineer","currentSkills":[],"experienceLevel":"Fresher","location":"India"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 4. Different location (Berlin)

**Expected behaviour:** Location-relevant research (searches mention Berlin/Germany).

```bash
curl -s -X POST http://localhost:PORT/career/analyze -H "Content-Type: application/json" -d '{"targetRole":"Backend Developer","currentSkills":["Java","Spring Boot"],"experienceLevel":"Junior","location":"Berlin, Germany"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 5. Bonus: weeksAvailable = 8

**Expected behaviour:** Roadmap adapted to 8 weeks.

```bash
curl -s -X POST http://localhost:PORT/career/analyze -H "Content-Type: application/json" -d '{"targetRole":"Full Stack Developer","currentSkills":["JavaScript","React","Node.js"],"experienceLevel":"Fresher","location":"Bengaluru, India","weeksAvailable":8}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 6. Missing target role

**Expected behaviour:** HTTP 400 before any agent call.

```bash
curl -s -X POST http://localhost:PORT/career/analyze -H "Content-Type: application/json" -d '{"currentSkills":["JavaScript"],"experienceLevel":"Fresher","location":"India"}'
```

**HTTP 400** (expected 400) - 21 ms

```json
{
  "error": "Invalid request",
  "details": [
    "targetRole is required and must be a string"
  ]
}
```

Tool executions logged by the server:

```text
(no tool executed)
```

## 7. currentSkills not an array

**Expected behaviour:** HTTP 400.

```bash
curl -s -X POST http://localhost:PORT/career/analyze -H "Content-Type: application/json" -d '{"targetRole":"Backend Developer","currentSkills":"Node.js","experienceLevel":"Fresher","location":"India"}'
```

**HTTP 400** (expected 400) - 2 ms

```json
{
  "error": "Invalid request",
  "details": [
    "currentSkills is required and must be an array of strings (it may be empty)"
  ]
}
```

Tool executions logged by the server:

```text
(no tool executed)
```

## 8. Invalid weeksAvailable

**Expected behaviour:** HTTP 400.

```bash
curl -s -X POST http://localhost:PORT/career/analyze -H "Content-Type: application/json" -d '{"targetRole":"Backend Developer","currentSkills":[],"experienceLevel":"Fresher","location":"India","weeksAvailable":0}'
```

**HTTP 400** (expected 400) - 0 ms

```json
{
  "error": "Invalid request",
  "details": [
    "weeksAvailable must be an integer between 1 and 52"
  ]
}
```

Tool executions logged by the server:

```text
(no tool executed)
```

## 9. Simulated upstream failure (offline stub)

**Expected behaviour:** HTTP 502.

```bash
curl -s -X POST http://localhost:PORT/career/analyze -H "Content-Type: application/json" -d '{"targetRole":"Backend Developer","currentSkills":[],"experienceLevel":"Fresher","location":"India"}'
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
