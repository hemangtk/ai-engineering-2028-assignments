import express from "express";
import cors from "cors";
import rubrics from "./routes/rubrics.js";
import submissions from "./routes/submissions.js";
import reviews from "./routes/reviews.js";

// Building the app is separate from starting it (index.js), so tests can
// create an app against an in-memory MongoDB with a fake model.
export function createApp() {
  const app = express();
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
  app.use(express.json({ limit: "100kb" }));
  app.get("/", (req, res) => res.json({ message: "Project Reviewer API is running" }));
  app.use("/api/rubrics", rubrics);
  app.use("/api/submissions", submissions);
  app.use("/api/reviews", reviews);
  app.use((req, res) => res.status(404).json({ error: "Route not found" }));
  // Central error mapping: 400 / 404 / 409 (HttpError), 502 (AI), 500 (DB/other).
  app.use((err, req, res, next) => {
    if (err.name === "HttpError") return res.status(err.status).json({ error: err.message });
    if (err.name === "AiServiceError") return res.status(502).json({ error: err.message });
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON body" });
    if (err.type === "entity.too.large") return res.status(413).json({ error: "Request body too large" });
    if (err.name === "ValidationError" || err.name === "CastError")
      return res.status(400).json({ error: err.message });
    console.error("Server error:", err.name);
    res.status(500).json({ error: "Server error" });
  });
  return app;
}
