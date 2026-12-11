import "dotenv/config";
import { loadConfig } from "./lib/config.js";
import { createGeminiClient } from "./geminiClient.js";
import { createSupportService } from "./supportService.js";
import { createApp } from "./app.js";

let config;
try {
  config = loadConfig(process.env, { required: ["GEMINI_API_KEY"], defaultPort: 3001 });
} catch (error) {
  console.error(`Startup aborted: ${error.message}`);
  process.exit(1);
}

console.log("Gemini API key is configured"); // never print the key itself
const client = createGeminiClient({ apiKey: config.geminiApiKey });
const supportService = createSupportService({ client, model: config.model });
const app = createApp({ supportService });

app.listen(config.port, () => {
  console.log(`Customer support API listening on http://localhost:${config.port} (model: ${config.model})`);
});
