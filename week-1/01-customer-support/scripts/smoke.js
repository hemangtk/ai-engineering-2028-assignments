// Step 2 of the brief: a standalone, harmless prompt to confirm connectivity.
// Run: npm run smoke   (needs a real GEMINI_API_KEY in .env)
import "dotenv/config";
import { loadConfig } from "../src/lib/config.js";
import { createGeminiClient } from "../src/geminiClient.js";

try {
  const config = loadConfig();
  const ai = createGeminiClient({ apiKey: config.geminiApiKey });
  const result = await ai.models.generateContent({
    model: config.model,
    contents: "Reply with exactly: connectivity ok",
  });
  console.log("Model:", config.model);
  console.log("Response:", result.text ?? "(no text)");
} catch (error) {
  console.error("Smoke test failed:", error.message);
  process.exitCode = 1;
}
