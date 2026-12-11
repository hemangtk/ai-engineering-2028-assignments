import "dotenv/config";
import { loadConfig } from "./lib/config.js";
import { createChatModel } from "./llm.js";
import { createSearchTool } from "./searchTool.js";
import { createShoppingAgent } from "./agent.js";
import { createApp } from "./app.js";

let config;
try {
  config = loadConfig(process.env, { required: ["GEMINI_API_KEY", "TAVILY_API_KEY"], defaultPort: 3006 });
} catch (error) {
  console.error(`Startup aborted: ${error.message}`);
  process.exit(1);
}

const model = createChatModel({ apiKey: config.geminiApiKey, model: config.model });
const searchTool = createSearchTool({ apiKey: config.tavilyApiKey });
const agent = createShoppingAgent({ model, searchTool });
const app = createApp({ agent });

app.listen(config.port, () => {
  console.log(`Shopping advisor API listening on http://localhost:${config.port} (model: ${config.model})`);
});
