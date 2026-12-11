import express from "express";
import { validateEvaluationRequest } from "./validation.js";
import { EmptyModelResponseError } from "./evaluator.js";
import { errorHandler, notFoundHandler } from "./lib/http.js";

/** Express app factory; the evaluator is injected for testability. */
export function createApp({ evaluator, logger = console }) {
  const app = express();
  app.use(express.json({ limit: "50kb" }));

  app.get("/health", (req, res) => res.json({ status: "ok" }));

  app.post("/interview/evaluate", async (req, res) => {
    const { errors, value } = validateEvaluationRequest(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: "Invalid request", details: errors });
    }
    try {
      const response = await evaluator.evaluate(value);
      return res.status(200).json({ response });
    } catch (error) {
      if (error instanceof EmptyModelResponseError) {
        logger.error("LLM returned an empty answer");
        return res.status(502).json({ error: "AI service returned an empty response" });
      }
      logger.error("LangChain call failed:", error?.message);
      return res.status(502).json({ error: "AI service failed" });
    }
  });

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
