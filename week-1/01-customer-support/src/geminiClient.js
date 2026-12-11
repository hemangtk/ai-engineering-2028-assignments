import { GoogleGenAI } from "@google/genai";

/**
 * Creates ONE reusable Gemini SDK client. Call this once at startup
 * (server.js), never inside the request handler.
 */
export function createGeminiClient({ apiKey, timeoutMs = 15000 }) {
  if (!apiKey) throw new Error("A Gemini API key is required to create the client");
  return new GoogleGenAI({ apiKey, httpOptions: { timeout: timeoutMs } });
}
