import { generateText } from "./llm.service.js";
import { REVIEWER_SYSTEM_PROMPT, buildReviewPrompt } from "../prompts/reviewer.prompt.js";

// Only produces draft text. Saving, approval and status changes are done by
// the controller, never by the model.
export function generateDraftReview(rubric, submission) {
  return generateText([
    { role: "system", content: REVIEWER_SYSTEM_PROMPT },
    { role: "user", content: buildReviewPrompt(rubric, submission) },
  ]);
}
