import "dotenv/config";
import { loadConfig } from "./lib/config.js";
import { createChatModel } from "./llm.js";
import { createExpenseStore } from "./expenseStore.js";
import { createExpenseAgent } from "./agent.js";
import { createApp } from "./app.js";

let config;
try {
  config = loadConfig(process.env, { required: ["GEMINI_API_KEY"], defaultPort: 3005 });
} catch (error) {
  console.error(`Startup aborted: ${error.message}`);
  process.exit(1);
}

const model = createChatModel({ apiKey: config.geminiApiKey, model: config.model });
const store = createExpenseStore(); // in-memory: resets on every restart
const agent = createExpenseAgent({ model, store });
const app = createApp({ agent });

app.listen(config.port, () => {
  console.log(`Expense assistant API listening on http://localhost:${config.port} (model: ${config.model})`);
});
