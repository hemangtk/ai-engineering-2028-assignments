import { ChatGoogle } from "@langchain/google";
import { AiServiceError } from "../utils/errors.js";

// The model is created lazily (on the first request), so the server and the
// tests can start without a GEMINI_API_KEY. Tests replace it with setLlm().
let llm = null;

export function getLlm() {
  if (llm) return llm;
  if (!process.env.GEMINI_API_KEY) {
    throw new AiServiceError("GEMINI_API_KEY is not configured");
  }
  llm = new ChatGoogle({
    model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    apiKey: process.env.GEMINI_API_KEY,
    temperature: 0.2,
    maxOutputTokens: 2000,
  });
  return llm;
}

// Dependency injection for tests: pass any object with an async invoke().
export function setLlm(customModel) {
  llm = customModel;
}

function extractText(result) {
  if (typeof result?.text === "string") return result.text;
  if (typeof result?.content === "string") return result.content;
  if (Array.isArray(result?.content)) {
    return result.content
      .map((part) => (typeof part === "string" ? part : part?.text ?? ""))
      .join("");
  }
  return "";
}

// Send role/content messages to the model and return ONLY the final text.
// Provider failures and empty answers both become AiServiceError (HTTP 502).
export async function generateText(messages) {
  const model = getLlm();
  let result;
  try {
    result = await model.invoke(messages);
  } catch (error) {
    throw new AiServiceError("Model request failed", { cause: error });
  }
  const text = extractText(result).trim();
  if (!text) throw new AiServiceError("Model returned an empty response");
  return text;
}
