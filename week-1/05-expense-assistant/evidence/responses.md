# Evidence - 05 AI Smart Expense Assistant

- Generated: 2026-12-11T17:11:58.742Z
- Mode: OFFLINE (no API keys; model replaced by a stub that always fails)
- Model: (default from src/lib/config.js)
- Endpoint: `POST /expenses/chat`
- Requests run: 3 / 13; status matched expectation: 3
- Missing env for online run: GEMINI_API_KEY -> positive cases skipped. Re-run `npm run evidence` with real keys in .env.

Secrets are redacted automatically. AI wording varies between runs; grade the facts, not the exact text.

## 1. Total spent

**Expected behaviour:** INR 13,500 (get_total_expenses).

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"How much have I spent?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 2. Food spending

**Expected behaviour:** INR 2,200 (get_category_expenses food).

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"How much did I spend on food?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 3. Highest category

**Expected behaviour:** Shopping, INR 5,500 (get_expense_breakdown).

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"Which category is highest?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 4. Budget remaining

**Expected behaviour:** INR 6,500 (get_budget_status).

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"How much budget remains?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 5. Another INR 8,000

**Expected behaviour:** Exceeds budget by INR 1,500 (get_budget_status proposedAmount=8000).

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"Can I spend another INR 8,000?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 6. Combined: highest + remaining

**Expected behaviour:** Multiple tool calls; Shopping INR 5,500, INR 13,500 of 20,000, INR 6,500 left.

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"Where am I spending the most money and how much budget is left?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 7. Reduce expenses

**Expected behaviour:** Suggestions grounded in the breakdown (shopping, entertainment).

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"How can I reduce expenses?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 8. Unknown category (rent)

**Expected behaviour:** No recorded rent category.

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"How much did I spend on rent?"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 9. Bonus: add expense WITHOUT authorization

**Expected behaviour:** Not added; asks to resend with confirmAddExpense: true.

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"Add a food expense of INR 300."}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 10. Bonus: add expense WITH authorization

**Expected behaviour:** Added (in memory only, resets on restart).

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"Add a food expense of INR 300.","confirmAddExpense":true}'
```

_Not run in this mode (needs real API keys). Expected HTTP 200._

## 11. Empty prompt

**Expected behaviour:** HTTP 400 before any agent call.

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"  "}'
```

**HTTP 400** (expected 400) - 22 ms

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

## 12. Non-boolean confirmAddExpense

**Expected behaviour:** HTTP 400.

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"Add 300 food","confirmAddExpense":"yes"}'
```

**HTTP 400** (expected 400) - 2 ms

```json
{
  "error": "Invalid request",
  "details": [
    "confirmAddExpense must be a boolean when provided"
  ]
}
```

Tool executions logged by the server:

```text
(no tool executed)
```

## 13. Simulated upstream failure (offline stub)

**Expected behaviour:** HTTP 502.

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"How much have I spent?"}'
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
