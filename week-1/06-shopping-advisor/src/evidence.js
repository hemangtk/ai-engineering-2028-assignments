import { extractText } from "./lib/extractText.js";
import { SEARCH_TOOL_NAME } from "./searchTool.js";

const URL_REGEX = /https?:\/\/[^\s<>"'`)\]}]+/g;

export function normalizeUrl(url) {
  return url.replace(/[.,;:!?]+$/, "").replace(/\/+$/, "").toLowerCase();
}

export function findUrls(text) {
  return [...new Set((String(text).match(URL_REGEX) ?? []).map((u) => u.replace(/[.,;:!?]+$/, "")))];
}

/** URLs actually returned by web search tool messages in this run. */
export function collectRetrievedUrls(messages = [], toolName = SEARCH_TOOL_NAME) {
  const urls = new Set();
  for (const m of messages) {
    if (m?.type !== "tool" || m.name !== toolName || m.status === "error") continue;
    findUrls(extractText(m.content)).forEach((u) => urls.add(normalizeUrl(u)));
  }
  return urls;
}

/** Deterministic guard: flag any link in the answer that no search returned. */
export function flagUnverifiedLinks(text, retrievedUrls) {
  const unverified = findUrls(text).filter((u) => !retrievedUrls.has(normalizeUrl(u)));
  if (!unverified.length) return text;
  return `${text}\n\nNote: the following link(s) were not returned by the web search and could not be verified: ${unverified.join(", ")}`;
}
