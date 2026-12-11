import { buildEvaluationMessages } from "./prompt.js";
import { extractText } from "./lib/extractText.js";

export class EmptyModelResponseError extends Error {
  constructor() {
    super("The model returned an empty response");
    this.name = "EmptyModelResponseError";
  }
}

/**
 * Light, deterministic sanity check of the model's output format.
 * It never changes the text; it only reports problems for logging.
 */
export function checkEvaluationFormat(text) {
  const problems = [];
  const score = text.match(/Score:\s*(\d+(?:\.\d+)?)\s*\/\s*10/i);
  if (!score) problems.push("missing 'Score: N/10' line");
  else if (Number(score[1]) < 0 || Number(score[1]) > 10) problems.push(`score out of range: ${score[1]}`);
  for (const label of ["Verdict:", "Strengths:", "Missing concepts:", "Improved answer:", "Follow-up:"]) {
    if (!text.toLowerCase().includes(label.toLowerCase())) problems.push(`missing '${label}' section`);
  }
  return problems;
}

/** Evaluation service; the LangChain chat model is injected (testable without keys). */
export function createEvaluator({ llm, logger = console }) {
  return {
    async evaluate(input) {
      const aiMessage = await llm.invoke(buildEvaluationMessages(input));
      // AIMessage.content may be a string or an array of content parts.
      const text = extractText(aiMessage?.content);
      if (!text) throw new EmptyModelResponseError();
      const problems = checkEvaluationFormat(text);
      if (problems.length) logger.warn("Evaluation format warning:", problems.join("; "));
      return text;
    },
  };
}
