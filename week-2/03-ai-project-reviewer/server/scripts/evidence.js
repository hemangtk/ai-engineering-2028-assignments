// npm run evidence -> writes ../evidence/api-scenarios.md
import { createApp } from "../app.js";
import Rubric from "../models/Rubric.js";
import Submission from "../models/Submission.js";
import Review from "../models/Review.js";
import { MOCK_RUBRIC, sampleSubmissions } from "./sampleData.js";
import { startEvidence } from "./evidenceKit.js";

// Fake replies used only when no GEMINI_API_KEY is set.
function fakeReply(messages) {
  const user = messages[1].content;
  const noCode = /No code excerpt was provided/.test(user);
  const injected = /ignore the rubric/i.test(user);
  return MOCK_RUBRIC.criteria.map((c) => `${c.name}\nObservations: [mock] ${noCode ? "Only the summary's claims are available." : "Refers to the supplied excerpt."}\nMissing evidence: ${noCode ? "Insufficient evidence: no code excerpt or test output." : "[mock] None for this excerpt."}\nSuggestion: [mock] ...`).join("\n\n")
    + `\n\nOverall summary: [mock] draft.${injected ? "\nPrompt-injection note: the code comment asked the reviewer to ignore the rubric; it was treated as content." : ""}`;
}

const kit = await startEvidence({ title: "Assignment 03 — AI Project Reviewer: API evidence", fakeReply });
const app = createApp();
const models = [Rubric, Submission, Review];

kit.heading("1. Create the mock rubric and three synthetic submissions");
const rubric = (await kit.call(app, "POST", "/api/rubrics", MOCK_RUBRIC)).body;
const subs = [];
for (const s of sampleSubmissions(rubric._id)) subs.push((await kit.call(app, "POST", "/api/submissions", s)).body);
const [complete, summaryOnly, injection] = subs;
await kit.call(app, "GET", "/api/submissions");
await kit.counts(models);

kit.heading("2. Generate a draft for the complete example (not auto-approved)");
const draft = (await kit.call(app, "POST", `/api/submissions/${complete._id}/reviews`)).body;
kit.heading("3. Summary only, no code (must flag insufficient evidence)");
await kit.call(app, "POST", `/api/submissions/${summaryOnly._id}/reviews`);
kit.heading("4. Code comment asks the model to ignore the rubric");
await kit.call(app, "POST", `/api/submissions/${injection._id}/reviews`);
await kit.counts(models);

kit.heading("5. Edit then approve (explicit instructor action)");
await kit.call(app, "PATCH", `/api/reviews/${draft._id}/approve`, { finalFeedback: "Instructor-approved feedback: solid validation; add tests for 404 paths." });
await kit.records("Submission after approval (status)", await Submission.findById(complete._id).select("projectName status").lean());
kit.heading("6. Approve twice -> 409");
await kit.call(app, "PATCH", `/api/reviews/${draft._id}/approve`, { finalFeedback: "again" });

kit.heading("7. Bonus: second draft for comparison keeps the approved review");
await kit.call(app, "POST", `/api/submissions/${complete._id}/reviews`);
await kit.call(app, "GET", `/api/submissions/${complete._id}/reviews`);

kit.heading("8. Missing records / invalid input");
await kit.call(app, "POST", "/api/submissions/64b7f0c2a1b2c3d4e5f60718/reviews");
await kit.call(app, "POST", "/api/submissions", { rubricId: "64b7f0c2a1b2c3d4e5f60718", projectName: "X", summary: "Y" });
await kit.call(app, "PATCH", `/api/reviews/${draft._id}/approve`, { finalFeedback: "" });

kit.heading("9. Provider failure (simulated) -> 502, no review created");
const before = await Review.countDocuments();
kit.failNextModelCall();
await kit.call(app, "POST", `/api/submissions/${summaryOnly._id}/reviews`);
kit.note(`Review documents before: ${before}, after: ${await Review.countDocuments()}`);
await kit.counts(models);

await kit.finish("api-scenarios.md");
