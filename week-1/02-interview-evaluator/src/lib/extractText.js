/**
 * Helpers that turn model / agent output into plain text.
 *
 * LangChain message `content` can be a plain string OR an array of content
 * parts (e.g. [{ type: "text", text: "..." }, { type: "reasoning", ... }]).
 * We only keep visible text parts so that hidden reasoning, tool-call parts
 * or provider metadata never leak to API clients.
 */
export function extractText(content) {
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && part.type === "text" && typeof part.text === "string" && part.thought !== true) {
          return part.text;
        }
        return "";
      })
      .join("")
      .trim();
  }
  return "";
}

function messageType(message) {
  if (!message) return undefined;
  if (typeof message.type === "string") return message.type;
  if (typeof message._getType === "function") return message._getType();
  return undefined;
}

/**
 * Returns the text of the FINAL AI message of an agent run, or "" when the
 * run did not end with a non-empty AI answer (e.g. it ended on a tool message).
 * Intermediate tool calls / tool results are never returned.
 */
export function getFinalAgentText(result) {
  const messages = result?.messages;
  if (!Array.isArray(messages) || messages.length === 0) return "";
  const last = messages.at(-1);
  if (messageType(last) !== "ai") return "";
  return extractText(last.content);
}
