// Sanitized trace of what is sent to the model.
// We log ONLY the stage, the conversation ID, message roles and counts —
// never message contents, API keys or provider metadata.
export function describeModelInput(stage, conversationId, messages) {
  const roles = messages.map((m) => m.role);
  return {
    stage,
    conversationId: conversationId ?? "-",
    totalMessages: messages.length,
    historyMessages: roles.filter((r) => r !== "system").length - 1,
    roles,
  };
}

export function traceModelInput(stage, conversationId, messages) {
  if (process.env.TRACE_LOGS === "off") return;
  const t = describeModelInput(stage, conversationId, messages);
  console.log(
    `[trace] stage=${t.stage} conversation=${t.conversationId} ` +
      `messages=${t.totalMessages} history=${t.historyMessages} roles=${t.roles.join(",")}`,
  );
}
