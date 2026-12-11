import { generateText } from "./llm.service.js";
import {
  STUDY_PLANNER_SYSTEM_PROMPT,
  buildStudyPlannerPrompt,
} from "../prompts/GoalPrompt.js";

// Only talks to the model. It does not read or write MongoDB, so the
// controller decides whether a generated plan is saved (it isn't on preview).
export async function generateStudyPlan(goal, days, availableHours) {
  const messages = [
    { role: "system", content: STUDY_PLANNER_SYSTEM_PROMPT },
    { role: "user", content: buildStudyPlannerPrompt(goal, days, availableHours) },
  ];
  // generateText throws AiServiceError (-> 502) on provider failure or empty text.
  return generateText(messages);
}
