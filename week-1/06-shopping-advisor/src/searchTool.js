import { TavilySearch } from "@langchain/tavily";

/**
 * Tavily web search tool (created once at startup).
 * maxResults = results per search (not number of searches); topic/searchDepth
 * shape the search - they do not make every result true.
 * Note: TavilySearch catches its own API errors and returns { error } instead
 * of throwing; evidence.js detects that and the app discloses it.
 */
export const SEARCH_TOOL_NAME = "tavily_search";

export function createSearchTool({ apiKey }) {
  if (!apiKey) throw new Error("A Tavily API key is required to create the search tool");
  return new TavilySearch({
    maxResults: 5,
    topic: "general",
    searchDepth: "basic",
    tavilyApiKey: apiKey,
  });
}
