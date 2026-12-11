import { CURRENCY } from "./data.js";

/**
 * Pure, deterministic business functions. Same data in -> same numbers out.
 * They never mutate the array they receive. Gemini never does this arithmetic.
 */

export function formatINR(amount) {
  const sign = amount < 0 ? "-" : "";
  return `${sign}${CURRENCY} ${Math.abs(amount).toLocaleString("en-IN")}`;
}

export function normalizeCategory(category) {
  return String(category ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

const sum = (items) => items.reduce((total, e) => total + e.amount, 0);

export function listCategories(expenses) {
  return [...new Set(expenses.map((e) => e.category))];
}

export function getTotalExpenses(expenses) {
  const total = sum(expenses);
  return { currency: CURRENCY, total, formatted: formatINR(total), expenseCount: expenses.length };
}

export function getCategoryExpenses(expenses, category) {
  const normalized = normalizeCategory(category);
  const matches = expenses.filter((e) => e.category === normalized);
  if (matches.length === 0) {
    return {
      found: false,
      category: normalized,
      message: `No expenses are recorded under the category "${normalized}".`,
      availableCategories: listCategories(expenses),
    };
  }
  const total = sum(matches);
  return { found: true, category: normalized, currency: CURRENCY, total, formatted: formatINR(total), expenseCount: matches.length };
}

/** Groups by category: ACCUMULATES amounts (not record counts), sorted high to low. */
export function getExpenseBreakdown(expenses) {
  const totals = new Map();
  for (const e of expenses) {
    const current = totals.get(e.category) ?? { category: e.category, total: 0, expenseCount: 0 };
    current.total += e.amount;
    current.expenseCount += 1;
    totals.set(e.category, current);
  }
  const grandTotal = sum(expenses);
  const categories = [...totals.values()]
    .map((c) => ({
      ...c,
      formatted: formatINR(c.total),
      sharePercent: grandTotal === 0 ? 0 : Math.round((c.total / grandTotal) * 1000) / 10,
    }))
    .sort((a, b) => b.total - a.total || a.category.localeCompare(b.category));
  const top = categories[0]?.total;
  return {
    currency: CURRENCY,
    total: grandTotal,
    categories,
    // Array so ties are reported honestly.
    highestCategories: categories.filter((c) => c.total === top).map((c) => c.category),
  };
}

/**
 * Budget, total and remaining. Optional proposedAmount answers
 * "Can I spend another X?" with exact JS arithmetic.
 */
export function getBudgetStatus(expenses, budget, proposedAmount) {
  const totalSpent = sum(expenses);
  const remaining = budget - totalSpent;
  const status = {
    currency: CURRENCY,
    budget,
    totalSpent,
    remaining,
    formatted: { budget: formatINR(budget), totalSpent: formatINR(totalSpent), remaining: formatINR(remaining) },
    percentUsed: budget === 0 ? null : Math.round((totalSpent / budget) * 1000) / 10,
    overBudget: remaining < 0,
  };
  if (proposedAmount !== undefined) {
    const remainingAfter = remaining - proposedAmount;
    status.proposedPurchase = {
      amount: proposedAmount,
      remainingAfter,
      withinBudget: remainingAfter >= 0,
      exceedsBy: remainingAfter < 0 ? -remainingAfter : 0,
      formatted: {
        amount: formatINR(proposedAmount),
        remainingAfter: formatINR(remainingAfter),
        exceedsBy: formatINR(remainingAfter < 0 ? -remainingAfter : 0),
      },
    };
  }
  return status;
}
