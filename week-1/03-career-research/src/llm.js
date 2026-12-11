import { ChatGoogle } from "@langchain/google";

/** One reusable Gemini chat model. Larger output budget: roadmaps are long. */
export function createChatModel({ apiKey, model, temperature = 0.2, maxOutputTokens = 4096 }) {
  if (!apiKey) throw new Error("A Gemini API key is required to create the chat model");
  return new ChatGoogle({ model, apiKey, temperature, maxOutputTokens });
}
