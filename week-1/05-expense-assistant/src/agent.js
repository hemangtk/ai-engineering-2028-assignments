import { createAgent } from "langchain";
import { z } from "zod";
import { SYSTEM_PROMPT } from "./prompt.js";
import { createExpenseTools } from "./tools.js";
import { createToolLoggingMiddleware } from "./lib/toolLogger.js";

/** Per-request runtime context (NOT model-visible): who authorized writes. */
export const contextSchema = z.object({
  authorization: z.object({ confirmAddExpense: z.boolean(), used: z.boolean() }).passthrough(),
});

/** All tools registered with ONE agent; the model chooses which to call. */
export function createExpenseAgent({ model, store, tools = createExpenseTools({ store }), logger = console }) {
  return createAgent({
    model,
    tools,
    systemPrompt: SYSTEM_PROMPT,
    contextSchema,
    middleware: [createToolLoggingMiddleware({ logger })],
  });
}
