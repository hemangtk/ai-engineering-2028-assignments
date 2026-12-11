import { isPlainObject, readRequiredString } from "./lib/http.js";

/**
 * Validates POST /interview/evaluate bodies. Whitespace-only answers are
 * rejected: there is nothing to evaluate, so no model call should be made.
 */
export function validateEvaluationRequest(body) {
  const errors = [];
  if (!isPlainObject(body)) return { errors: ["Request body must be a JSON object"] };

  const topic = readRequiredString(body, "topic", errors, { maxLength: 100 });
  const difficulty = readRequiredString(body, "difficulty", errors, { maxLength: 50 });
  const question = readRequiredString(body, "question", errors, { maxLength: 1000 });
  const candidateAnswer = readRequiredString(body, "candidateAnswer", errors, { maxLength: 5000 });

  // Bonus: optional reference answer. If present it must be a non-empty string.
  let referenceAnswer;
  if (body.referenceAnswer !== undefined && body.referenceAnswer !== null) {
    referenceAnswer = readRequiredString(body, "referenceAnswer", errors, { maxLength: 5000 });
  }

  if (errors.length > 0) return { errors };
  return { errors, value: { topic, difficulty, question, candidateAnswer, referenceAnswer } };
}
