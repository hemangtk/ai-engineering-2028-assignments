import "dotenv/config";
import { connectDB } from "./config/db.js";
import { createApp } from "./app.js";

try {
  await connectDB();
  const port = process.env.PORT || 5000;
  createApp().listen(port, () => console.log("API listening on", port));
} catch (err) {
  console.error("Database startup failed:", err.name);
  process.exit(1);
}
