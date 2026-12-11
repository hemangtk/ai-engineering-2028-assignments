import "dotenv/config";
import { loadConfig } from "./lib/config.js";
import { createChatModel } from "./llm.js";
import { createEvaluator } from "./evaluator.js";
import { createApp } from "./app.js";

let config;
try {
  config = loadConfig(process.env, { required: ["GEMINI_API_KEY"], defaultPort: 3002 });
} catch (error) {
  console.error(`Startup aborted: ${error.message}`);
  process.exit(1);
}

const llm = createChatModel({ apiKey: config.geminiApiKey, model: config.model });
console.log("LangChain Gemini model initialized:", config.model);
const app = createApp({ evaluator: createEvaluator({ llm }) });

app.listen(config.port, () => {
  console.log(`Interview evaluator API listening on http://localhost:${config.port}`);
});
