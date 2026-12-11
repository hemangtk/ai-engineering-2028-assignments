import { TUTOR_SYSTEM_PROMPT } from "../prompts/TutorPrompt.js";
import { generateText } from "../services/llm.service.js";
import { getHistory, saveTurn, deleteConversation } from "../services/conversation.service.js";
import { validateConversationId, validatePrompt } from "../utils/validation.js";
import { traceModelInput } from "../utils/trace.js";

// POST /api/tutor/chat — same request/response contract as Assignment 01.
// Error separation: validation → 400, database → 500, provider → 502.
export async function chat(req, res) {
  const conversationId = validateConversationId(req.body?.conversationId);
  const prompt = validatePrompt(req.body?.prompt);

  // 1. Await the database read (a failure here is a 500, before any model call).
  const history = await getHistory(conversationId);

  // 2. system prompt + stored history + current prompt (exactly once).
  const messages = [
    { role: "system", content: TUTOR_SYSTEM_PROMPT },
    ...history,
    { role: "user", content: prompt },
  ];
  traceModelInput("mongo", conversationId, messages);

  // 3. Provider failure → AiServiceError → 502, nothing written.
  const response = await generateText(messages);

  // 4. Await both writes BEFORE reporting success (a failure here is a 500).
  await saveTurn(conversationId, prompt, response);

  res.json({ conversationId, response });
}

// DELETE /api/tutor/conversations/:id — remove a conversation and its messages.
export async function removeConversation(req, res) {
  const conversationId = validateConversationId(req.params.id);
  await deleteConversation(conversationId);
  res.status(204).end();
}
