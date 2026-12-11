// Plain database read endpoints — no model invocation.
import { listConversations, conversationExists, getHistory } from "../services/conversation.service.js";
import { validateConversationId } from "../utils/validation.js";
import { HttpError } from "../utils/errors.js";

// GET /api/conversations
export async function list(req, res) {
  res.json(await listConversations());
}

// GET /api/conversations/:id/messages
export async function messages(req, res) {
  const conversationId = validateConversationId(req.params.id);
  if (!(await conversationExists(conversationId))) {
    throw new HttpError(404, "Conversation not found");
  }
  res.json({ conversationId, messages: await getHistory(conversationId) });
}
