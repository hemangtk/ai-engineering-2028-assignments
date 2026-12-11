import { ChatGoogle } from "@langchain/google";

/** One reusable Gemini chat model. */
export function createChatModel({ apiKey, model, temperature = 0.2, maxOutputTokens = 1024 }) {
  if (!apiKey) throw new Error("A Gemini API key is required to create the chat model");
  return new ChatGoogle({ model, apiKey, temperature, maxOutputTokens });
}
