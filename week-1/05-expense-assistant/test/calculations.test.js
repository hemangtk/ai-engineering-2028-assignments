import { test } from "node:test";
import assert from "node:assert/strict";
import { STARTER_EXPENSES, MONTHLY_BUDGET } from "../src/data.js";
import {
  getTotalExpenses, getCategoryExpenses, getExpenseBreakdown, getBudgetStatus, formatINR,
} from "../src/calculations.js";

// Reference table from the brief.
const REFERENCE = { food: 2200, travel: 1800, shopping: 5500, entertainment: 2200, utilities: 1800 };

test("total matches reference INR 13,500", () => {
  assert.equal(getTotalExpenses(STARTER_EXPENSES).total, 13500);
  assert.equal(getTotalExpenses(STARTER_EXPENSES).formatted, "INR 13,500");
});

test("every category total matches the reference table", () => {
  for (const [category, amount] of Object.entries(REFERENCE)) {
    const r = getCategoryExpenses(STARTER_EXPENSES, category);
    assert.equal(r.found, true);
    assert.equal(r.total, amount, category);
  }
  assert.equal(getCategoryExpenses(STARTER_EXPENSES, "  FOOD ").total, 2200);
});

test("unknown category (rent) -> found=false with recorded categories", () => {
  const r = getCategoryExpenses(STARTER_EXPENSES, "rent");
  assert.equal(r.found, false);
  assert.equal(r.total, undefined);
  assert.deepEqual(r.availableCategories.sort(), Object.keys(REFERENCE).sort());
});

test("breakdown accumulates amounts (not counts) and shopping is highest", () => {
  const b = getExpenseBreakdown(STARTER_EXPENSES);
  assert.equal(b.total, 13500);
  assert.deepEqual(Object.fromEntries(b.categories.map((c) => [c.category, c.total])), REFERENCE);
  assert.deepEqual(b.highestCategories, ["shopping"]);
  assert.equal(b.categories[0].category, "shopping");
  assert.equal(b.categories.find((c) => c.category === "food").expenseCount, 3);
});

test("budget status: 20,000 budget, 13,500 spent, 6,500 remaining", () => {
  const s = getBudgetStatus(STARTER_EXPENSES, MONTHLY_BUDGET);
  assert.equal(s.budget, 20000);
  assert.equal(s.totalSpent, 13500);
  assert.equal(s.remaining, 6500);
  assert.equal(s.overBudget, false);
  assert.equal(s.proposedPurchase, undefined);
});

test("another INR 8,000 exceeds the budget by INR 1,500; 6,500 fits exactly", () => {
  const p = getBudgetStatus(STARTER_EXPENSES, MONTHLY_BUDGET, 8000).proposedPurchase;
  assert.equal(p.withinBudget, false);
  assert.equal(p.exceedsBy, 1500);
  assert.equal(p.formatted.exceedsBy, "INR 1,500");
  const exact = getBudgetStatus(STARTER_EXPENSES, MONTHLY_BUDGET, 6500).proposedPurchase;
  assert.equal(exact.withinBudget, true);
  assert.equal(exact.exceedsBy, 0);
});

test("empty data and already-exceeded budget", () => {
  assert.equal(getTotalExpenses([]).total, 0);
  assert.deepEqual(getExpenseBreakdown([]).highestCategories, []);
  const over = getBudgetStatus([{ id: 1, category: "x", amount: 25000 }], 20000);
  assert.equal(over.remaining, -5000);
  assert.equal(over.overBudget, true);
  assert.equal(over.formatted.remaining, "-INR 5,000");
});

test("functions never mutate the starter data", () => {
  const snapshot = JSON.stringify(STARTER_EXPENSES);
  getExpenseBreakdown(STARTER_EXPENSES);
  getBudgetStatus(STARTER_EXPENSES, MONTHLY_BUDGET, 100);
  assert.equal(JSON.stringify(STARTER_EXPENSES), snapshot);
  assert.ok(Object.isFrozen(STARTER_EXPENSES));
  assert.equal(formatINR(100000), "INR 1,00,000");
});
