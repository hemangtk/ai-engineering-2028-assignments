import { createAgent } from "langchain";
import { SYSTEM_PROMPT } from "./prompt.js";
import { createCustomTools } from "./tools.js";
import { createToolLoggingMiddleware } from "./lib/toolLogger.js";

/** One agent: three required custom tools + bonus bundle tool + Tavily. */
export function createShoppingAgent({ model, searchTool, customTools = createCustomTools(), logger = console }) {
  return createAgent({
    model,
    tools: [...customTools, searchTool],
    systemPrompt: SYSTEM_PROMPT,
    middleware: [createToolLoggingMiddleware({ logger })],
  });
}
