// Teaching-only routes that reproduce the earlier milestones so their model
// input can be compared with the final Map-based route.
import { TUTOR_SYSTEM_PROMPT } from "../prompts/TutorPrompt.js";
import { generateText } from "../services/llm.service.js";
import {
  getSharedHistory,
  appendSharedTurn,
  resetSharedHistory,
} from "../services/arrayMemory.demo.js";
import { validatePrompt } from "../utils/validation.js";
import { traceModelInput } from "../utils/trace.js";

// STAGE 1 — stateless: the model only ever sees system + current prompt,
// so "explain the previous example again" cannot work.
export async function statelessChat(req, res) {
  const prompt = validatePrompt(req.body?.prompt);
  const messages = [
    { role: "system", content: TUTOR_SYSTEM_PROMPT },
    { role: "user", content: prompt },
  ];
  traceModelInput("stateless", req.body?.conversationId, messages);
  const response = await generateText(messages);
  res.json({ response });
}

// STAGE 2 — one global array: follow-ups work, but EVERY conversation
// (and every user) shares the same history. conversationId is ignored.
export async function arrayChat(req, res) {
  const prompt = validatePrompt(req.body?.prompt);
  const messages = [
    { role: "system", content: TUTOR_SYSTEM_PROMPT },
    ...getSharedHistory(),
    { role: "user", content: prompt },
  ];
  traceModelInput("array", req.body?.conversationId, messages);
  const response = await generateText(messages);
  appendSharedTurn(prompt, response);
  res.json({ conversationId: req.body?.conversationId ?? null, response });
}

export async function resetArray(req, res) {
  resetSharedHistory();
  res.status(204).end();
}
