import { createMiddleware, ToolMessage } from "langchain";

/** Keeps the useful first lines of an error and drops stack frames. */
export function summarizeError(error) {
  const raw = String(error?.message ?? error ?? "Unknown error");
  const lines = raw
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("at "));
  return lines.join(" ").slice(0, 300);
}

/**
 * Agent middleware that wraps EVERY real tool execution (custom tools and
 * Tavily alike). It logs the tool name and the arguments the runtime actually
 * executed with, and converts thrown errors (including Zod argument
 * validation failures) into an error ToolMessage so the model can disclose
 * the failure instead of the whole request crashing.
 */
export function createToolLoggingMiddleware({ logger = console } = {}) {
  return createMiddleware({
    name: "ToolExecutionLogger",
    wrapToolCall: async (request, handler) => {
      const { name, args, id } = request.toolCall;
      const startedAt = Date.now();
      logger.log(`[tool] -> ${name} args=${JSON.stringify(args)}`);
      try {
        const result = await handler(request);
        const status = result?.status ?? "success";
        logger.log(`[tool] <- ${name} status=${status} (${Date.now() - startedAt} ms)`);
        return result;
      } catch (error) {
        const message = summarizeError(error);
        logger.error(`[tool] x  ${name} failed: ${message}`);
        return new ToolMessage({
          content: JSON.stringify({ error: "TOOL_EXECUTION_FAILED", tool: name, message }),
          tool_call_id: id,
          name,
          status: "error",
        });
      }
    },
  });
}
