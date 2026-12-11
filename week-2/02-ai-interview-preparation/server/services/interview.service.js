import { generateText } from "./llm.service.js";
import { INTERVIEWER_SYSTEM_PROMPT, buildQuestionPrompt } from "../prompts/interviewer.prompt.js";
import { EVALUATOR_SYSTEM_PROMPT, buildEvaluationPrompt } from "../prompts/evaluator.prompt.js";

// Each call is stateless: the saved profile (and question) are passed in
// explicitly every time. No database access here.

export function generateQuestions(profile, questionCount, rubric) {
  return generateText([
    { role: "system", content: INTERVIEWER_SYSTEM_PROMPT },
    { role: "user", content: buildQuestionPrompt(profile, questionCount, rubric) },
  ]);
}

export function evaluateAnswer(profile, question, answer, rubric) {
  return generateText([
    { role: "system", content: EVALUATOR_SYSTEM_PROMPT },
    { role: "user", content: buildEvaluationPrompt(profile, question, answer, rubric) },
  ]);
}
