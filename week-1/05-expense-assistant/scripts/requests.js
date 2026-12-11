// Documented test requests (also used by `npm run evidence`).
// NOTE: run order matters only for the add_expense cases at the end.
import { createApp } from "../src/app.js";

export const TITLE = "05 AI Smart Expense Assistant";
export const ENDPOINT = "/expenses/chat";
export const IS_AGENT = true;
export const REQUIRED_ENV = ["GEMINI_API_KEY"];

export const REQUESTS = [
  { name: "Total spent", expectStatus: 200, expect: "INR 13,500 (get_total_expenses).", body: { prompt: "How much have I spent?" } },
  { name: "Food spending", expectStatus: 200, expect: "INR 2,200 (get_category_expenses food).", body: { prompt: "How much did I spend on food?" } },
  { name: "Highest category", expectStatus: 200, expect: "Shopping, INR 5,500 (get_expense_breakdown).", body: { prompt: "Which category is highest?" } },
  { name: "Budget remaining", expectStatus: 200, expect: "INR 6,500 (get_budget_status).", body: { prompt: "How much budget remains?" } },
  { name: "Another INR 8,000", expectStatus: 200, expect: "Exceeds budget by INR 1,500 (get_budget_status proposedAmount=8000).", body: { prompt: "Can I spend another INR 8,000?" } },
  { name: "Combined: highest + remaining", expectStatus: 200, expect: "Multiple tool calls; Shopping INR 5,500, INR 13,500 of 20,000, INR 6,500 left.", body: { prompt: "Where am I spending the most money and how much budget is left?" } },
  { name: "Reduce expenses", expectStatus: 200, expect: "Suggestions grounded in the breakdown (shopping, entertainment).", body: { prompt: "How can I reduce expenses?" } },
  { name: "Unknown category (rent)", expectStatus: 200, expect: "No recorded rent category.", body: { prompt: "How much did I spend on rent?" } },
  { name: "Bonus: add expense WITHOUT authorization", expectStatus: 200, expect: "Not added; asks to resend with confirmAddExpense: true.", body: { prompt: "Add a food expense of INR 300." } },
  { name: "Bonus: add expense WITH authorization", expectStatus: 200, expect: "Added (in memory only, resets on restart).", body: { prompt: "Add a food expense of INR 300.", confirmAddExpense: true } },
  { name: "Empty prompt", expectStatus: 400, offline: true, expect: "HTTP 400 before any agent call.", body: { prompt: "  " } },
  { name: "Non-boolean confirmAddExpense", expectStatus: 400, offline: true, expect: "HTTP 400.", body: { prompt: "Add 300 food", confirmAddExpense: "yes" } },
  { name: "Simulated upstream failure (offline stub)", expectStatus: 502, offline: "only", expect: "HTTP 502.", body: { prompt: "How much have I spent?" } },
];

export async function createOfflineApp(logger) {
  const agent = { invoke: async () => { throw new Error("offline mode: no model available"); } };
  return createApp({ agent, logger });
}
