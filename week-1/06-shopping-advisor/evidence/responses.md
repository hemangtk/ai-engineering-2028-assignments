# Evidence - 06 AI Shopping Advisor and Market Comparison Agent

- Generated: 2026-12-11T17:11:59.674Z
- Mode: OFFLINE (no API keys; model replaced by a stub that always fails)
- Model: (default from src/lib/config.js)
- Endpoint: `POST /shopping/chat`
- Requests run: 3 / 10; status matched expectation: 3
- Missing env for online run: GEMINI_API_KEY, TAVILY_API_KEY -> positive cases skipped. Re-run `npm run evidence` with real keys in .env.

Secrets are redacted automatically. AI wording varies between runs; grade the facts, not the exact text.

## 1. Price of MacBook Air

**Expected behaviour:** Internal lookup only: INR 90,000 (no tavily_search).

```bash
curl -s -X POST http://localhost:PORT/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"What is the price of the MacBook Air?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 2. Laptops <= INR 60,000

**Expected behaviour:** Lenovo, ASUS and Dell; Dell disclosed as out of stock.

```bash
curl -s -X POST http://localhost:PORT/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"Which laptops are under or equal to INR 60,000?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 3. Is Dell Inspiron available?

**Expected behaviour:** Out of stock (check_stock).

```bash
curl -s -X POST http://localhost:PORT/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"Is the Dell Inspiron available?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 4. Available 16GB laptop within 60,000

**Expected behaviour:** ASUS Vivobook (Dell excluded as out of stock).

```bash
curl -s -X POST http://localhost:PORT/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 5. Compare ASUS Vivobook with online prices

**Expected behaviour:** search_product + tavily_search; store vs external separated; links; model-variant uncertainty disclosed.

```bash
curl -s -X POST http://localhost:PORT/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"Compare the ASUS Vivobook in your store with current online prices."}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 6. Laptop and accessories within 60,000

**Expected behaviour:** Multiple lookups + calculate_combined_price; budget-aware bundle.

```bash
curl -s -X POST http://localhost:PORT/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"I need a laptop plus a mouse and keyboard, total within INR 60,000. What can I get?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 7. What is an operating system?

**Expected behaviour:** Direct LLM answer, no tools.

```bash
curl -s -X POST http://localhost:PORT/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"What is an operating system?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 8. Empty prompt

**Expected behaviour:** HTTP 400 before any agent call.

```bash
curl -s -X POST http://localhost:PORT/shopping/chat -H "Content-Type: application/json" -d '{"prompt":""}'
```

**HTTP 400** (expected 400) - 20 ms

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

## 9. Missing prompt

**Expected behaviour:** HTTP 400.

```bash
curl -s -X POST http://localhost:PORT/shopping/chat -H "Content-Type: application/json" -d '{}'
```

**HTTP 400** (expected 400) - 3 ms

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
curl -s -X POST http://localhost:PORT/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"Price of MacBook Air?"}'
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
