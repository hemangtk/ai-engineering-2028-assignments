import { HttpError } from "./errors.js";

// 1-100 letters, digits, hyphens or underscores (a UUID also matches).
export const CONVERSATION_ID_PATTERN = /^[A-Za-z0-9_-]{1,100}$/;
export const MAX_PROMPT_LENGTH = 4000;

export function validateConversationId(id) {
  if (typeof id !== "string" || !CONVERSATION_ID_PATTERN.test(id)) {
    throw new HttpError(
      400,
      "conversationId must be 1-100 letters, digits, hyphens or underscores",
    );
  }
  return id;
}

// Returns the trimmed prompt, or throws HTTP 400.
export function validatePrompt(prompt) {
  if (typeof prompt !== "string" || !prompt.trim()) {
    throw new HttpError(400, "A non-empty prompt is required");
  }
  const text = prompt.trim();
  if (text.length > MAX_PROMPT_LENGTH) {
    throw new HttpError(400, `Prompt must be at most ${MAX_PROMPT_LENGTH} characters`);
  }
  return text;
}
