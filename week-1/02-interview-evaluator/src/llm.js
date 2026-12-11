import { ChatGoogle } from "@langchain/google";

/**
 * Creates ONE reusable LangChain chat model (call once at startup).
 * Low temperature reduces - but does not eliminate - grading variation.
 */
export function createChatModel({ apiKey, model, temperature = 0.2, maxOutputTokens = 1024 }) {
  if (!apiKey) throw new Error("A Gemini API key is required to create the chat model");
  return new ChatGoogle({ model, apiKey, temperature, maxOutputTokens });
}
