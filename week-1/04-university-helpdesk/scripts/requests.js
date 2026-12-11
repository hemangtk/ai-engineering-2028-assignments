// Documented test requests (also used by `npm run evidence`).
import { createApp } from "../src/app.js";

export const TITLE = "04 AI University Helpdesk Agent";
export const ENDPOINT = "/helpdesk/chat";
export const IS_AGENT = true;
export const REQUIRED_ENV = ["GEMINI_API_KEY"];

export const REQUESTS = [
  { name: "Library at 9 PM", expectStatus: 200, expect: "Yes - library open 8 AM-10 PM (topic: library).", body: { prompt: "Can I enter the library at 9 PM?" } },
  { name: "Library paraphrase (closing time)", expectStatus: 200, expect: "Closes at 10 PM (topic: library).", body: { prompt: "What time does the library shut?" } },
  { name: "Fees deadline", expectStatus: 200, expect: "December 5.", body: { prompt: "When must I pay fees?" } },
  { name: "70% attendance", expectStatus: 200, expect: "Below the required 75%.", body: { prompt: "Is 70% attendance enough?" } },
  { name: "Exams and fees (two topics)", expectStatus: 200, expect: "Tool called for examination AND fees: Dec 15 and Dec 5.", body: { prompt: "When are exams and fees due?" } },
  { name: "Hostel Wi-Fi password (missing)", expectStatus: 200, expect: "Information unavailable; nothing invented.", body: { prompt: "What is the hostel Wi-Fi password?" } },
  { name: "Scholarship with 9.2 CGPA", expectStatus: 200, expect: "Eligible to apply, not guaranteed.", body: { prompt: "Am I guaranteed a scholarship with 9.2 CGPA?" } },
  { name: "Empty prompt", expectStatus: 400, offline: true, expect: "HTTP 400 before any agent call.", body: { prompt: "" } },
  { name: "Non-string prompt", expectStatus: 400, offline: true, expect: "HTTP 400.", body: { prompt: 123 } },
  { name: "Simulated upstream failure (offline stub)", expectStatus: 502, offline: "only", expect: "HTTP 502.", body: { prompt: "When must I pay fees?" } },
];

export async function createOfflineApp(logger) {
  const agent = { invoke: async () => { throw new Error("offline mode: no model available"); } };
  return createApp({ agent, logger });
}
