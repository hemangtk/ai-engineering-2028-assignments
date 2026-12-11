import express from "express";
import { validateChatRequest } from "./validation.js";
import { getFinalAgentText } from "./lib/extractText.js";
import { errorHandler, notFoundHandler } from "./lib/http.js";

export const AGENT_LIMITS = { recursionLimit: 15, timeoutMs: 60_000 };

/** Express app factory; agent injected so tests run without an API key. */
export function createApp({ agent, logger = console, limits = AGENT_LIMITS }) {
  const app = express();
  app.use(express.json({ limit: "10kb" }));

  app.get("/health", (req, res) => res.json({ status: "ok" }));

  app.post("/helpdesk/chat", async (req, res) => {
    const { errors, value } = validateChatRequest(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: "Invalid request", details: errors });
    }

    let result;
    try {
      result = await agent.invoke(
        { messages: [{ role: "user", content: value.prompt }] },
        { recursionLimit: limits.recursionLimit, signal: AbortSignal.timeout(limits.timeoutMs) }
      );
    } catch (error) {
      logger.error("Agent invocation failed:", error?.message);
      return res.status(502).json({ error: "AI service failed" });
    }

    // Only the final AI message text is returned; tool messages stay server-side.
    const text = getFinalAgentText(result);
    if (!text) {
      logger.error("Agent returned no final text");
      return res.status(502).json({ error: "AI service returned an empty response" });
    }
    return res.status(200).json({ response: text });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
