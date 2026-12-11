# Evidence - 05 AI Smart Expense Assistant

- Generated: 2026-12-11T21:29:41.698Z
- Mode: ONLINE (real Gemini)
- Model: gemini-3.5-flash-lite
- Endpoint: `POST /expenses/chat`
- Requests run: 12 / 13; status matched expectation: 12


Secrets are redacted automatically. AI wording varies between runs; grade the facts, not the exact text.

## 1. Total spent

**Expected behaviour:** INR 13,500 (get_total_expenses).

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"How much have I spent?"}'
```

**HTTP 200** (expected 200) - 2275 ms

```json
{
  "response": "You have spent a total of INR 13,500 this month across 10 expenses."
}
```

Tool executions logged by the server:

```text
[tool] -> get_total_expenses args={}
[tool] <- get_total_expenses status=success (16 ms)
```

## 2. Food spending

**Expected behaviour:** INR 2,200 (get_category_expenses food).

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"How much did I spend on food?"}'
```

**HTTP 200** (expected 200) - 1617 ms

```json
{
  "response": "You spent INR 2,200 on food across 3 transactions this month."
}
```

Tool executions logged by the server:

```text
[tool] -> get_category_expenses args={"category":"food"}
[tool] <- get_category_expenses status=success (1 ms)
```

## 3. Highest category

**Expected behaviour:** Shopping, INR 5,500 (get_expense_breakdown).

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"Which category is highest?"}'
```

**HTTP 200** (expected 200) - 1476 ms

```json
{
  "response": "The highest spending category is shopping at INR 5,500, which accounts for 40.7% of your total monthly expenses."
}
```

Tool executions logged by the server:

```text
[tool] -> get_expense_breakdown args={}
[tool] <- get_expense_breakdown status=success (3 ms)
```

## 4. Budget remaining

**Expected behaviour:** INR 6,500 (get_budget_status).

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"How much budget remains?"}'
```

**HTTP 200** (expected 200) - 2140 ms

```json
{
  "response": "You have INR 6,500 remaining out of your total budget of INR 20,000, with INR 13,500 already spent this month."
}
```

Tool executions logged by the server:

```text
[tool] -> get_budget_status args={}
[tool] <- get_budget_status status=success (1 ms)
```

## 5. Another INR 8,000

**Expected behaviour:** Exceeds budget by INR 1,500 (get_budget_status proposedAmount=8000).

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"Can I spend another INR 8,000?"}'
```

**HTTP 200** (expected 200) - 1663 ms

```json
{
  "response": "No, you cannot spend another INR 8,000. Your remaining balance is INR 6,500, so an expense of INR 8,000 exceeds your budget by INR 1,500."
}
```

Tool executions logged by the server:

```text
[tool] -> get_budget_status args={"proposedAmount":8000}
[tool] <- get_budget_status status=success (1 ms)
```

## 6. Combined: highest + remaining

**Expected behaviour:** Multiple tool calls; Shopping INR 5,500, INR 13,500 of 20,000, INR 6,500 left.

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"Where am I spending the most money and how much budget is left?"}'
```

**HTTP 200** (expected 200) - 2248 ms

```json
{
  "response": "You are spending the most money on shopping, with a total of INR 5,500. You have INR 6,500 left in your budget. To save more, you might want to look closely at your shopping expenses since they take up the largest share of your spending."
}
```

Tool executions logged by the server:

```text
[tool] -> get_expense_breakdown args={}
[tool] -> get_budget_status args={}
[tool] <- get_expense_breakdown status=success (1 ms)
[tool] <- get_budget_status status=success (0 ms)
```

## 7. Reduce expenses

**Expected behaviour:** Suggestions grounded in the breakdown (shopping, entertainment).

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"How can I reduce expenses?"}'
```

**HTTP 200** (expected 200) - 1094 ms

```json
{
  "response": "Your highest spending is in shopping at INR 5,500, which accounts for 40.7% of your total expenses. To reduce costs, I suggest reviewing your shopping purchases first, as it represents your largest expense category."
}
```

Tool executions logged by the server:

```text
[tool] -> get_expense_breakdown args={}
[tool] <- get_expense_breakdown status=success (1 ms)
```

## 8. Unknown category (rent)

**Expected behaviour:** No recorded rent category.

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"How much did I spend on rent?"}'
```

**HTTP 200** (expected 200) - 1213 ms

```json
{
  "response": "There is no recorded spending in the \"rent\" category. The recorded categories with expenses are food, travel, shopping, entertainment, and utilities."
}
```

Tool executions logged by the server:

```text
[tool] -> get_category_expenses args={"category":"rent"}
[tool] <- get_category_expenses status=success (1 ms)
```

## 9. Bonus: add expense WITHOUT authorization

**Expected behaviour:** Not added; asks to resend with confirmAddExpense: true.

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"Add a food expense of INR 300."}'
```

**HTTP 200** (expected 200) - 2002 ms

```json
{
  "response": "Your food expense of INR 300 was not added because authorization is required. Please re-send your request with `confirmAddExpense: true` to confirm. Added expenses are kept in memory only and reset on server restart."
}
```

Tool executions logged by the server:

```text
[tool] -> add_expense args={"category":"food","amount":300}
[tool] <- add_expense status=success (1 ms)
```

## 10. Bonus: add expense WITH authorization

**Expected behaviour:** Added (in memory only, resets on restart).

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"Add a food expense of INR 300.","confirmAddExpense":true}'
```

**HTTP 200** (expected 200) - 2073 ms

```json
{
  "response": "I have successfully recorded a food expense of INR 300. Please note that this expense is stored in memory only and will be lost when the server restarts."
}
```

Tool executions logged by the server:

```text
[tool] -> add_expense args={"amount":300,"category":"food"}
[tool] <- add_expense status=success (1 ms)
```

## 11. Empty prompt

**Expected behaviour:** HTTP 400 before any agent call.

```bash
curl -s -X POST http://localhost:PORT/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"  "}'
```

**HTTP 400** (expected 400) - 4 ms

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

**HTTP 400** (expected 400) - 4 ms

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

_Not run in this mode (needs real API keys). Expected HTTP 502._
