import { STARTER_EXPENSES, MONTHLY_BUDGET } from "./data.js";
import { normalizeCategory } from "./calculations.js";

/**
 * In-memory store. Works on a COPY of the starter data so the frozen starter
 * array is never mutated. Data added via add_expense is lost on restart.
 */
export function createExpenseStore({ expenses = STARTER_EXPENSES, budget = MONTHLY_BUDGET } = {}) {
  const records = expenses.map((e) => ({ ...e }));
  return {
    budget,
    /** Read-only snapshot for the read-only tools. */
    list() {
      return records.map((e) => ({ ...e }));
    },
    add({ category, amount }) {
      if (!Number.isFinite(amount) || amount <= 0) throw new Error("amount must be a positive finite number");
      const normalized = normalizeCategory(category);
      if (!normalized) throw new Error("category is required");
      const id = records.reduce((max, e) => Math.max(max, e.id), 0) + 1;
      const record = { id, category: normalized, amount };
      records.push(record);
      return { ...record };
    },
  };
}
