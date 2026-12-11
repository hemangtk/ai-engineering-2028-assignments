import express from "express";
import cors from "cors";
import tutor from "./routes/tutor.js";
import conversations from "./routes/conversations.js";
import { HttpError, AiServiceError } from "./utils/errors.js";

// Build the Express app without connecting to MongoDB or listening,
// so tests can create fresh instances (e.g. to simulate a restart).
export function createApp() {
  const app = express();
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
  app.use(express.json({ limit: "100kb" }));

  app.get("/", (req, res) => res.json({ message: "Persistent tutor API is running" }));
  app.use("/api/tutor", tutor);
  app.use("/api/conversations", conversations);

  app.use((req, res) => res.status(404).json({ error: "Route not found" }));

  // Central error handler (Express 5 forwards rejected async handlers here).
  app.use((err, req, res, next) => {
    if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
    if (err instanceof AiServiceError) {
      console.error("AI service error:", err.message);
      return res.status(502).json({ error: "AI service failed" });
    }
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ error: err.message });
    }
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Malformed JSON body" });
    if (err.type === "entity.too.large") return res.status(413).json({ error: "Request body too large" });
    // Anything else (including MongoDB being unavailable) is a controlled 500.
    console.error("Server error:", err.name);
    res.status(500).json({ error: "Server error" });
  });

  return app;
}
