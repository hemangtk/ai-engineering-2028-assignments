// Inspect a raw AIMessage once (Step 2 of the brief). Needs a real key.
import "dotenv/config";
import { loadConfig } from "../src/lib/config.js";
import { createChatModel } from "../src/llm.js";

try {
  const config = loadConfig();
  const llm = createChatModel({ apiKey: config.geminiApiKey, model: config.model });
  const message = await llm.invoke("In one sentence, what is a closure in JavaScript?");
  console.log("Message type:", message.type);
  console.log("Content:", JSON.stringify(message.content, null, 2));
  console.log("Usage:", message.usage_metadata);
} catch (error) {
  console.error("Smoke test failed:", error.message);
  process.exitCode = 1;
}
