// INTERMEDIATE STAGE (teaching demo only — do NOT use in the real route).
// A single module-level array shared by EVERY request and EVERY user.
// The conversationId is ignored, which is exactly the bug we want to show:
// chat B receives chat A's messages.
const sharedHistory = [];

export function getSharedHistory() {
  return sharedHistory.map((message) => ({ ...message }));
}

export function appendSharedTurn(userText, assistantText) {
  sharedHistory.push(
    { role: "user", content: userText },
    { role: "assistant", content: assistantText },
  );
}

export function resetSharedHistory() {
  sharedHistory.length = 0;
}
