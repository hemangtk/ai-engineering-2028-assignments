import "dotenv/config";
import { ChatGoogle } from "@langchain/google";
import { AiServiceError } from "../utils/errors.js";

// The model is created lazily (on first use) instead of at import time.
// This means the server, the seed script and the tests can start without a
// GEMINI_API_KEY, and tests can swap in a fake model with setLlm().
let llm = null;

export function getLlm() {
  if (llm) return llm;
  if (!process.env.GEMINI_API_KEY) {
    throw new AiServiceError("Missing GEMINI_API_KEY in .env");
  }
  llm = new ChatGoogle({
    model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    apiKey: process.env.GEMINI_API_KEY,
    temperature: 0.2,
    maxOutputTokens: 3000,
  });
  console.log("LangChain Gemini model initialized");
  return llm;
}

// Dependency injection for tests: pass any object with an async invoke(messages).
export function setLlm(customModel) {
  llm = customModel;
}

// LangChain AIMessage exposes .text; fall back to .content for safety.
export function extractText(result) {
  if (typeof result?.text === "string") return result.text;
  if (typeof result?.content === "string") return result.content;
  if (Array.isArray(result?.content)) {
    return result.content
      .map((part) => (typeof part === "string" ? part : part?.text ?? ""))
      .join("");
  }
  return "";
}

// Reusable invocation layer: messages in, trimmed text out.
// Provider errors and empty output both become AiServiceError (HTTP 502).
export async function generateText(messages) {
  let result;
  try {
    result = await getLlm().invoke(messages);
  } catch (error) {
    if (error instanceof AiServiceError) throw error;
    console.error("LLM call failed:", error.name); // never log keys or prompts
    throw new AiServiceError("AI service failed");
  }
  const text = extractText(result).trim();
  if (!text) throw new AiServiceError("AI returned an empty response");
  return text;
}
