import { test } from "node:test";
import assert from "node:assert/strict";
import { createExpenseStore } from "../src/expenseStore.js";
import { createExpenseTools } from "../src/tools.js";
import { STARTER_EXPENSES } from "../src/data.js";

const toolsFor = (store = createExpenseStore()) => Object.fromEntries(createExpenseTools({ store }).map((t) => [t.name, t]));
const call = async (t, args, config) => JSON.parse(await t.invoke(args, config));

test("exposes four required tools + bonus add_expense with distinct names and descriptions", () => {
  const tools = createExpenseTools({ store: createExpenseStore() });
  assert.deepEqual(tools.map((t) => t.name), [
    "get_total_expenses", "get_category_expenses", "get_expense_breakdown", "get_budget_status", "add_expense",
  ]);
  for (const t of tools) assert.ok(t.description.length > 30);
});

test("tool.invoke returns reference values", async () => {
  const t = toolsFor();
  assert.equal((await call(t.get_total_expenses, {})).total, 13500);
  assert.equal((await call(t.get_category_expenses, { category: "food" })).total, 2200);
  assert.equal((await call(t.get_category_expenses, { category: "rent" })).found, false);
  assert.deepEqual((await call(t.get_expense_breakdown, {})).highestCategories, ["shopping"]);
  assert.equal((await call(t.get_budget_status, {})).remaining, 6500);
  assert.equal((await call(t.get_budget_status, { proposedAmount: 8000 })).proposedPurchase.exceedsBy, 1500);
});

test("invalid tool arguments fail Zod validation", async () => {
  const t = toolsFor();
  await assert.rejects(() => t.get_category_expenses.invoke({ category: 5 }), /expected schema/);
  await assert.rejects(() => t.get_category_expenses.invoke({}), /expected schema/);
  await assert.rejects(() => t.get_budget_status.invoke({ proposedAmount: -10 }), /expected schema/);
  await assert.rejects(() => t.get_budget_status.invoke({ proposedAmount: "8000" }), /expected schema/);
  await assert.rejects(() => t.add_expense.invoke({ category: "food", amount: 0 }), /expected schema/);
  await assert.rejects(() => t.add_expense.invoke({ category: "food", amount: -5 }), /expected schema/);
  await assert.rejects(() => t.add_expense.invoke({ category: "food", amount: Infinity }), /expected schema/);
});

test("add_expense refuses without explicit authorization and does not write", async () => {
  const store = createExpenseStore();
  const t = toolsFor(store);
  const r = await call(t.add_expense, { category: "food", amount: 300 });
  assert.equal(r.added, false);
  assert.equal(r.error, "AUTHORIZATION_REQUIRED");
  const r2 = await call(t.add_expense, { category: "food", amount: 300 }, { context: { authorization: { confirmAddExpense: false, used: false } } });
  assert.equal(r2.added, false);
  assert.equal(store.list().length, 10);
});

test("add_expense writes once when authorized, then blocks further writes in the same request", async () => {
  const store = createExpenseStore();
  const t = toolsFor(store);
  const authorization = { confirmAddExpense: true, used: false };
  const r = await call(t.add_expense, { category: " Food ", amount: 300 }, { context: { authorization } });
  assert.equal(r.added, true);
  assert.deepEqual(r.expense, { id: 11, category: "food", amount: 300 });
  assert.equal(r.newTotal, 13800);
  assert.equal((await call(t.get_category_expenses, { category: "food" })).total, 2500);
  const again = await call(t.add_expense, { category: "food", amount: 1 }, { context: { authorization } });
  assert.equal(again.error, "WRITE_LIMIT");
  assert.equal(store.list().length, 11);
  // Starter data untouched; a fresh store resets (like a restart).
  assert.equal(STARTER_EXPENSES.length, 10);
  assert.equal(createExpenseStore().list().length, 10);
});
