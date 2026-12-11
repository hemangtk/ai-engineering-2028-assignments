// Documented test requests (also used by `npm run evidence`).
// offline: true -> deterministic, runs without API keys; "only" -> offline-mode demo only.
import { createApp } from "../src/app.js";

export const TITLE = "03 AI Career Research Assistant";
export const ENDPOINT = "/career/analyze";
export const IS_AGENT = true;
export const REQUIRED_ENV = ["GEMINI_API_KEY", "TAVILY_API_KEY"];

export const REQUESTS = [
  { name: "Backend role, Node.js skills (India)", expectStatus: 200, expect: "Backend-specific roadmap; tavily_search executed; real source URLs.",
    body: { targetRole: "Backend Developer", currentSkills: ["JavaScript", "Node.js", "Express", "MongoDB"], experienceLevel: "Fresher", location: "India" } },
  { name: "Frontend role, React skills", expectStatus: 200, expect: "Frontend-specific roadmap.",
    body: { targetRole: "Frontend Developer", currentSkills: ["HTML", "CSS", "JavaScript", "React"], experienceLevel: "Fresher", location: "India" } },
  { name: "AI Engineer, no AI skills (empty array)", expectStatus: 200, expect: "Beginner-friendly plan.",
    body: { targetRole: "AI Engineer", currentSkills: [], experienceLevel: "Fresher", location: "India" } },
  { name: "Different location (Berlin)", expectStatus: 200, expect: "Location-relevant research (searches mention Berlin/Germany).",
    body: { targetRole: "Backend Developer", currentSkills: ["Java", "Spring Boot"], experienceLevel: "Junior", location: "Berlin, Germany" } },
  { name: "Bonus: weeksAvailable = 8", expectStatus: 200, expect: "Roadmap adapted to 8 weeks.",
    body: { targetRole: "Full Stack Developer", currentSkills: ["JavaScript", "React", "Node.js"], experienceLevel: "Fresher", location: "Bengaluru, India", weeksAvailable: 8 } },
  { name: "Missing target role", expectStatus: 400, offline: true, expect: "HTTP 400 before any agent call.",
    body: { currentSkills: ["JavaScript"], experienceLevel: "Fresher", location: "India" } },
  { name: "currentSkills not an array", expectStatus: 400, offline: true, expect: "HTTP 400.",
    body: { targetRole: "Backend Developer", currentSkills: "Node.js", experienceLevel: "Fresher", location: "India" } },
  { name: "Invalid weeksAvailable", expectStatus: 400, offline: true, expect: "HTTP 400.",
    body: { targetRole: "Backend Developer", currentSkills: [], experienceLevel: "Fresher", location: "India", weeksAvailable: 0 } },
  { name: "Simulated upstream failure (offline stub)", expectStatus: 502, offline: "only", expect: "HTTP 502.",
    body: { targetRole: "Backend Developer", currentSkills: [], experienceLevel: "Fresher", location: "India" } },
];

export async function createOfflineApp(logger) {
  const agent = { invoke: async () => { throw new Error("offline mode: no model available"); } };
  return createApp({ agent, logger });
}
