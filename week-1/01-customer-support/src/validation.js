import { ALLOWED_TONES } from "./policies.js";
import { isPlainObject, readRequiredString } from "./lib/http.js";

/**
 * Validates POST /support/reply bodies BEFORE any paid model call.
 * Returns { errors: string[], value?: { customerName, complaint, tone } }.
 */
export function validateSupportRequest(body) {
  const errors = [];
  if (!isPlainObject(body)) {
    return { errors: ["Request body must be a JSON object"] };
  }
  const customerName = readRequiredString(body, "customerName", errors, { maxLength: 100 });
  const complaint = readRequiredString(body, "complaint", errors, { maxLength: 2000 });
  const rawTone = readRequiredString(body, "tone", errors, { maxLength: 30 });
  let tone;
  if (rawTone !== undefined) {
    tone = rawTone.toLowerCase();
    if (!ALLOWED_TONES.includes(tone)) {
      errors.push(`tone must be one of: ${ALLOWED_TONES.join(", ")}`);
    }
  }
  if (errors.length > 0) return { errors };
  return { errors, value: { customerName, complaint, tone } };
}
