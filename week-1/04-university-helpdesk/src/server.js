import "dotenv/config";
import { loadConfig } from "./lib/config.js";
import { createChatModel } from "./llm.js";
import { createHelpdeskAgent } from "./agent.js";
import { createApp } from "./app.js";

let config;
try {
  config = loadConfig(process.env, { required: ["GEMINI_API_KEY"], defaultPort: 3004 });
} catch (error) {
  console.error(`Startup aborted: ${error.message}`);
  process.exit(1);
}

const model = createChatModel({ apiKey: config.geminiApiKey, model: config.model });
const agent = createHelpdeskAgent({ model });
const app = createApp({ agent });

app.listen(config.port, () => {
  console.log(`University helpdesk API listening on http://localhost:${config.port} (model: ${config.model})`);
});
