import { TUTOR_SYSTEM_PROMPT } from "../prompts/TutorPrompt.js";
import { generateText } from "../services/llm.service.js";
import {
  getHistory,
  appendTurn,
  clearConversation as clearStoredConversation,
} from "../services/memory.service.js";
import { validateConversationId, validatePrompt } from "../utils/validation.js";
import { traceModelInput } from "../utils/trace.js";

// POST /api/tutor/chat  — final, Map-based memory.
export async function chat(req, res) {
  // 1. Validate BEFORE touching memory or the model.
  const conversationId = validateConversationId(req.body?.conversationId);
  const prompt = validatePrompt(req.body?.prompt);

  // 2. Assemble model input: system prompt, this conversation's history,
  //    then the current prompt — which appears exactly once.
  const history = getHistory(conversationId);
  const messages = [
    { role: "system", content: TUTOR_SYSTEM_PROMPT },
    ...history,
    { role: "user", content: prompt },
  ];
  traceModelInput("map", conversationId, messages);

  // 3. Call the model. On failure an AiServiceError (502) is thrown and
  //    the stored history is left unchanged.
  const response = await generateText(messages);

  // 4. Only now store the successful user/assistant pair.
  appendTurn(conversationId, prompt, response);

  res.json({ conversationId, response });
}

// DELETE /api/tutor/conversations/:id — clear one conversation only.
export async function clearConversation(req, res) {
  const conversationId = validateConversationId(req.params.id);
  clearStoredConversation(conversationId);
  res.status(204).end();
}
