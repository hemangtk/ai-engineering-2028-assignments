import { createAgent } from "langchain";
import { SYSTEM_PROMPT } from "./prompt.js";
import { createToolLoggingMiddleware } from "./lib/toolLogger.js";

/**
 * createAgent wires the model + Tavily tool. The runtime (not Gemini)
 * executes the tool calls the model requests; the middleware logs each one.
 */
export function createCareerAgent({ model, searchTool, logger = console }) {
  return createAgent({
    model,
    tools: [searchTool],
    systemPrompt: SYSTEM_PROMPT,
    middleware: [createToolLoggingMiddleware({ logger })],
  });
}
