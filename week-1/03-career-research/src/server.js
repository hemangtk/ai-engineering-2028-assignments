import "dotenv/config";
import { loadConfig } from "./lib/config.js";
import { createChatModel } from "./llm.js";
import { createSearchTool } from "./searchTool.js";
import { createCareerAgent } from "./agent.js";
import { createApp } from "./app.js";

let config;
try {
  config = loadConfig(process.env, { required: ["GEMINI_API_KEY", "TAVILY_API_KEY"], defaultPort: 3003 });
} catch (error) {
  console.error(`Startup aborted: ${error.message}`);
  process.exit(1);
}

console.log("Gemini and Tavily keys are configured"); // never print the keys
const model = createChatModel({ apiKey: config.geminiApiKey, model: config.model });
const searchTool = createSearchTool({ apiKey: config.tavilyApiKey });
const agent = createCareerAgent({ model, searchTool });
const app = createApp({ agent });

app.listen(config.port, () => {
  console.log(`Career research API listening on http://localhost:${config.port} (model: ${config.model})`);
});
