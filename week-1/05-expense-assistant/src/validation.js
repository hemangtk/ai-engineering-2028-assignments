import { isPlainObject, readRequiredString } from "./lib/http.js";

/** { prompt: string, confirmAddExpense?: boolean } */
export function validateChatRequest(body) {
  const errors = [];
  if (!isPlainObject(body)) return { errors: ["Request body must be a JSON object"] };
  const prompt = readRequiredString(body, "prompt", errors, { maxLength: 1000 });
  if (body.confirmAddExpense !== undefined && typeof body.confirmAddExpense !== "boolean") {
    errors.push("confirmAddExpense must be a boolean when provided");
  }
  if (errors.length > 0) return { errors };
  return { errors, value: { prompt, confirmAddExpense: body.confirmAddExpense === true } };
}
