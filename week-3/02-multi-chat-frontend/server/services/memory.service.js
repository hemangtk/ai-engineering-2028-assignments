// FINAL STAGE: Map-based conversation memory.
// Each conversation ID gets its own array of { role, content } messages,
// so conversations are isolated from each other.
// Everything lives in server RAM: it disappears when the process restarts.
const conversations = new Map();

// Unseen IDs simply have an empty history.
// We return copies so callers cannot accidentally mutate stored history.
export function getHistory(conversationId) {
  const history = conversations.get(conversationId) ?? [];
  return history.map((message) => ({ ...message }));
}

// Called ONLY after the model returned a successful, non-empty reply,
// so a failed request never leaves half a turn in memory.
export function appendTurn(conversationId, userText, assistantText) {
  if (!conversations.has(conversationId)) conversations.set(conversationId, []);
  conversations
    .get(conversationId)
    .push(
      { role: "user", content: userText },
      { role: "assistant", content: assistantText },
    );
}

// Returns true if a conversation existed. Other conversations are untouched.
export function clearConversation(conversationId) {
  return conversations.delete(conversationId);
}

export function hasConversation(conversationId) {
  return conversations.has(conversationId);
}

export function conversationCount() {
  return conversations.size;
}

// Test helper: wipe everything (simulates a server restart).
export function clearAllConversations() {
  conversations.clear();
}
