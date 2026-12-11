/**
 * Wraps untrusted user text in a labelled block for the prompt.
 * Any tag-like sequences inside the text (e.g. "</customer_complaint>") are
 * neutralised so the user cannot "close" our delimiter and smuggle in
 * instructions that look like they come from the application.
 */
export function neutralizeTags(text) {
  return String(text).replace(/<(\/?)\s*([a-zA-Z_][\w-]*)\s*>/g, "[$1$2]");
}

export function fence(tag, text) {
  return `<${tag}>\n${neutralizeTags(text)}\n</${tag}>`;
}
