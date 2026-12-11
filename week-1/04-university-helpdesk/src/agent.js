import { createAgent } from "langchain";
import { SYSTEM_PROMPT } from "./prompt.js";
import { createUniversityInformationTool } from "./tools.js";
import { createToolLoggingMiddleware } from "./lib/toolLogger.js";

/** Agent with the single custom tool; the model chooses when to call it. */
export function createHelpdeskAgent({ model, tools = [createUniversityInformationTool()], logger = console }) {
  return createAgent({
    model,
    tools,
    systemPrompt: SYSTEM_PROMPT,
    middleware: [createToolLoggingMiddleware({ logger })],
  });
}
