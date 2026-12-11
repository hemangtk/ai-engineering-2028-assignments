import { extractText } from "./lib/extractText.js";
import { SEARCH_TOOL_NAME } from "./searchTool.js";

const URL_REGEX = /https?:\/\/[^\s<>"'`)\]}]+/g;

export function normalizeUrl(url) {
  return url.replace(/[.,;:!?]+$/, "").replace(/\/+$/, "").toLowerCase();
}

export function findUrls(text) {
  return [...new Set((String(text).match(URL_REGEX) ?? []).map((u) => u.replace(/[.,;:!?]+$/, "")))];
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/**
 * Deterministically inspects the agent's message history (NOT returned to the
 * client) to learn which searches really ran and which URLs they returned.
 */
export function collectSearchEvidence(messages = [], toolName = SEARCH_TOOL_NAME) {
  const evidence = { searchCalls: 0, successfulSearches: 0, failedSearches: 0, urls: new Set() };
  for (const message of messages) {
    if (message?.type !== "tool" || message.name !== toolName) continue;
    evidence.searchCalls += 1;
    const text = extractText(message.content);
    const data = parseJson(text);
    const failed =
      message.status === "error" || (data && typeof data === "object" && "error" in data) || !text;
    let urls = [];
    if (!failed) {
      urls = Array.isArray(data?.results)
        ? data.results.map((r) => r?.url).filter((u) => typeof u === "string")
        : findUrls(text);
    }
    if (failed || urls.length === 0) {
      evidence.failedSearches += 1;
    } else {
      evidence.successfulSearches += 1;
      urls.forEach((u) => evidence.urls.add(normalizeUrl(u)));
    }
  }
  return evidence;
}

export const NO_EVIDENCE_NOTE =
  "Note: no web search results were successfully retrieved for this request, so the market requirements above are NOT backed by current search evidence. Treat them as general guidance and verify against live job postings.";

/**
 * Enforced in JavaScript, not just in the prompt:
 *  - disclose when no search evidence was retrieved;
 *  - flag any link in the answer that did not come from an actual search result.
 */
export function finalizeCareerResponse(text, evidence) {
  const notes = [];
  if (evidence.successfulSearches === 0) notes.push(NO_EVIDENCE_NOTE);
  const unverified = findUrls(text).filter((u) => !evidence.urls.has(normalizeUrl(u)));
  if (unverified.length) {
    notes.push(
      `Note: the following link(s) were not among the retrieved search results and could not be verified: ${unverified.join(", ")}`
    );
  }
  return notes.length ? `${text}\n\n${notes.join("\n")}` : text;
}
