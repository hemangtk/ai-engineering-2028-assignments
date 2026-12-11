import { generateText } from "../services/llm.service.js";
import { STUDY_ASSISTANT_SYSTEM_PROMPT } from "../prompts/ChatSystemPrompt.js";
import { getHistory, addMessage } from "../services/memory.service.js";

// Plan generation moved to controllers/aiPlans.js (preview + confirm).

export async function chat(req, res) {
  const { prompt, conversationId } = req.body ?? {};

  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({
      error: "A non-empty prompt is required",
    });
  }

  const history = getHistory(conversationId);
  const messages = [
    { role: "system", content: STUDY_ASSISTANT_SYSTEM_PROMPT },
    ...history,
    { role: "user", content: prompt },
  ];

  // generateText throws AiServiceError -> 502 via the error handler.
  const answer = await generateText(messages);

  // Store the turn only after a successful, non-empty reply.
  addMessage(conversationId, "user", prompt);
  addMessage(conversationId, "assistant", answer);

  return res.json({ conversationId, response: answer });
}
