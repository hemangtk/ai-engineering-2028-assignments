import { isPlainObject, readRequiredString } from "./lib/http.js";

export function validateChatRequest(body) {
  const errors = [];
  if (!isPlainObject(body)) return { errors: ["Request body must be a JSON object"] };
  const prompt = readRequiredString(body, "prompt", errors, { maxLength: 1000 });
  if (errors.length > 0) return { errors };
  return { errors, value: { prompt } };
}
