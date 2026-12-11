import { tool } from "@langchain/core/tools";
import { z } from "zod";
import {
  getTotalExpenses,
  getCategoryExpenses,
  getExpenseBreakdown,
  getBudgetStatus,
  formatINR,
} from "./calculations.js";

const json = (value) => JSON.stringify(value);

/**
 * Builds the agent's tools around an injected store (fresh store per test).
 * Each tool is independent; the four required ones are read-only.
 */
export function createExpenseTools({ store }) {
  const getTotalExpensesTool = tool(async () => json(getTotalExpenses(store.list())), {
    name: "get_total_expenses",
    description: "Returns the total amount spent this month across ALL categories (INR). Use for 'how much have I spent'.",
    schema: z.object({}),
  });

  const getCategoryExpensesTool = tool(async ({ category }) => json(getCategoryExpenses(store.list(), category)), {
    name: "get_category_expenses",
    description:
      "Returns the total spent in ONE category (e.g. food, travel, shopping, entertainment, utilities). Returns found=false with the list of recorded categories when the category has no records.",
    schema: z.object({
      category: z.string().trim().min(1).max(40).describe("Expense category name, e.g. 'food'"),
    }),
  });

  const getExpenseBreakdownTool = tool(async () => json(getExpenseBreakdown(store.list())), {
    name: "get_expense_breakdown",
    description:
      "Returns spending grouped by category (totals, share of spending, sorted highest first) and the highest category. Use for 'where do I spend most', comparisons and saving suggestions.",
    schema: z.object({}),
  });

  const getBudgetStatusTool = tool(
    async ({ proposedAmount }) => json(getBudgetStatus(store.list(), store.budget, proposedAmount)),
    {
      name: "get_budget_status",
      description:
        "Returns the monthly budget, total spent and remaining balance (INR). Pass proposedAmount to check whether an additional purchase fits: the result includes remainingAfter, withinBudget and exceedsBy computed exactly.",
      schema: z.object({
        proposedAmount: z
          .number()
          .positive()
          .max(100_000_000)
          .optional()
          .describe("Optional amount in INR the user is considering spending in addition to current expenses"),
      }),
    }
  );

  // BONUS: the only write tool. Authorization is enforced HERE in code using
  // the per-request context set by the HTTP layer - not by the prompt.
  const addExpenseTool = tool(
    async ({ category, amount }, config) => {
      const auth = config?.context?.authorization;
      if (!auth || auth.confirmAddExpense !== true) {
        return json({
          added: false,
          error: "AUTHORIZATION_REQUIRED",
          message:
            'Expense NOT added. The user must explicitly authorize writes by re-sending the request with "confirmAddExpense": true.',
        });
      }
      if (auth.used) {
        return json({ added: false, error: "WRITE_LIMIT", message: "Only one expense can be added per authorized request." });
      }
      auth.used = true;
      const record = store.add({ category, amount });
      return json({
        added: true,
        expense: record,
        formattedAmount: formatINR(record.amount),
        note: "Stored in memory only; it will be lost when the server restarts.",
        newTotal: getTotalExpenses(store.list()).total,
      });
    },
    {
      name: "add_expense",
      description:
        "Records ONE new expense in the in-memory list. Only use when the user explicitly asks to add/record an expense with a category and amount. Fails with AUTHORIZATION_REQUIRED unless the request was explicitly authorized.",
      schema: z.object({
        category: z.string().trim().min(1).max(40).describe("Expense category, e.g. 'food'"),
        amount: z.number().positive().max(10_000_000).describe("Positive amount in INR"),
      }),
    }
  );

  return [getTotalExpensesTool, getCategoryExpensesTool, getExpenseBreakdownTool, getBudgetStatusTool, addExpenseTool];
}
