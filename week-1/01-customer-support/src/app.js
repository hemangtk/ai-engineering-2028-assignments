import express from "express";
import { validateSupportRequest } from "./validation.js";
import { EmptyModelResponseError } from "./supportService.js";
import { errorHandler, notFoundHandler } from "./lib/http.js";

/**
 * Builds the Express app. `supportService` is injected (dependency injection)
 * so tests can supply a fake and no API key is needed to import this module.
 */
export function createApp({ supportService, logger = console }) {
  const app = express();
  app.use(express.json({ limit: "20kb" }));

  app.get("/health", (req, res) => res.json({ status: "ok" }));

  app.post("/support/reply", async (req, res) => {
    // 1. Validate before spending money on a model call.
    const { errors, value } = validateSupportRequest(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: "Invalid request", details: errors });
    }

    // 2. Call Gemini through the service; map upstream problems to 502.
    try {
      const response = await supportService.draftReply(value);
      return res.status(200).json({ response });
    } catch (error) {
      if (error instanceof EmptyModelResponseError) {
        logger.error("Gemini returned an empty answer");
        return res.status(502).json({ error: "AI service returned an empty response" });
      }
      logger.error("Gemini call failed:", error?.message);
      return res.status(502).json({ error: "AI service failed" });
    }
  });

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
