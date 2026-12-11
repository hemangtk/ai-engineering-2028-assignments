import "dotenv/config";
import { connectDB } from "./config/db.js";
import { createApp } from "./app.js";

const PORT = process.env.PORT || 8001;
try {
  await connectDB();
  createApp().listen(PORT, () => console.log("Persistent tutor API listening on", PORT));
} catch (err) {
  console.error("Database startup failed:", err.name);
  process.exit(1);
}
