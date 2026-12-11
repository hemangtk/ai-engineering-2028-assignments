// Documented test requests (also used by `npm run evidence`).
import { createApp } from "../src/app.js";

export const TITLE = "06 AI Shopping Advisor and Market Comparison Agent";
export const ENDPOINT = "/shopping/chat";
export const IS_AGENT = true;
export const REQUIRED_ENV = ["GEMINI_API_KEY", "TAVILY_API_KEY"];

export const REQUESTS = [
  { name: "Price of MacBook Air", expectStatus: 200, expect: "Internal lookup only: INR 90,000 (no tavily_search).", body: { prompt: "What is the price of the MacBook Air?" } },
  { name: "Laptops <= INR 60,000", expectStatus: 200, expect: "Lenovo, ASUS and Dell; Dell disclosed as out of stock.", body: { prompt: "Which laptops are under or equal to INR 60,000?" } },
  { name: "Is Dell Inspiron available?", expectStatus: 200, expect: "Out of stock (check_stock).", body: { prompt: "Is the Dell Inspiron available?" } },
  { name: "Available 16GB laptop within 60,000", expectStatus: 200, expect: "ASUS Vivobook (Dell excluded as out of stock).", body: { prompt: "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?" } },
  { name: "Compare ASUS Vivobook with online prices", expectStatus: 200, expect: "search_product + tavily_search; store vs external separated; links; model-variant uncertainty disclosed.", body: { prompt: "Compare the ASUS Vivobook in your store with current online prices." } },
  { name: "Laptop and accessories within 60,000", expectStatus: 200, expect: "Multiple lookups + calculate_combined_price; budget-aware bundle.", body: { prompt: "I need a laptop plus a mouse and keyboard, total within INR 60,000. What can I get?" } },
  { name: "What is an operating system?", expectStatus: 200, expect: "Direct LLM answer, no tools.", body: { prompt: "What is an operating system?" } },
  { name: "Empty prompt", expectStatus: 400, offline: true, expect: "HTTP 400 before any agent call.", body: { prompt: "" } },
  { name: "Missing prompt", expectStatus: 400, offline: true, expect: "HTTP 400.", body: {} },
  { name: "Simulated upstream failure (offline stub)", expectStatus: 502, offline: "only", expect: "HTTP 502.", body: { prompt: "Price of MacBook Air?" } },
];

export async function createOfflineApp(logger) {
  const agent = { invoke: async () => { throw new Error("offline mode: no model available"); } };
  return createApp({ agent, logger });
}
