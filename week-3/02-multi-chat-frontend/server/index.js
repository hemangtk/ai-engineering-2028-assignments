import "dotenv/config";
import { createApp } from "./app.js";

const PORT = process.env.PORT || 8001;
createApp().listen(PORT, () => console.log("Tutor API listening on", PORT));
