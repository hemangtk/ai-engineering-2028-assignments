// Call every business function / tool directly - no AI, no API key.
// Run: npm run try-tools
import { createExpenseStore } from "../src/expenseStore.js";
import { createExpenseTools } from "../src/tools.js";

const tools = Object.fromEntries(createExpenseTools({ store: createExpenseStore() }).map((t) => [t.name, t]));
console.log("total      ", await tools.get_total_expenses.invoke({}));
console.log("food       ", await tools.get_category_expenses.invoke({ category: "Food" }));
console.log("rent       ", await tools.get_category_expenses.invoke({ category: "rent" }));
console.log("breakdown  ", await tools.get_expense_breakdown.invoke({}));
console.log("budget     ", await tools.get_budget_status.invoke({}));
console.log("budget+8000", await tools.get_budget_status.invoke({ proposedAmount: 8000 }));
console.log("add (no auth)", await tools.add_expense.invoke({ category: "food", amount: 100 }));
