import express from "express";
import { validateCareerRequest } from "./validation.js";
import { buildProfileMessage } from "./prompt.js";
import { collectSearchEvidence, finalizeCareerResponse } from "./evidence.js";
import { getFinalAgentText } from "./lib/extractText.js";
import { errorHandler, notFoundHandler } from "./lib/http.js";

// Hard limits enforced in code (a prompt saying "max 4 searches" is not a limit).
export const AGENT_LIMITS = { recursionLimit: 20, timeoutMs: 120_000 };

/** Express app factory; the agent is injected so tests run without API keys. */
export function createApp({ agent, logger = console, limits = AGENT_LIMITS }) {
  const app = express();
  app.use(express.json({ limit: "20kb" }));

  app.get("/health", (req, res) => res.json({ status: "ok" }));

  app.post("/career/analyze", async (req, res) => {
    const { errors, value } = validateCareerRequest(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: "Invalid request", details: errors });
    }

    let result;
    try {
      result = await agent.invoke(
        { messages: [{ role: "user", content: buildProfileMessage(value) }] },
        { recursionLimit: limits.recursionLimit, signal: AbortSignal.timeout(limits.timeoutMs) }
      );
    } catch (error) {
      logger.error("Agent invocation failed:", error?.message);
      return res.status(502).json({ error: "AI service failed" });
    }

    const text = getFinalAgentText(result);
    if (!text) {
      logger.error("Agent returned no final text");
      return res.status(502).json({ error: "AI service returned an empty response" });
    }

    const evidence = collectSearchEvidence(result.messages);
    logger.log(
      `[agent] searches=${evidence.searchCalls} ok=${evidence.successfulSearches} failed=${evidence.failedSearches} urls=${evidence.urls.size}`
    );
    return res.status(200).json({ response: finalizeCareerResponse(text, evidence) });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
