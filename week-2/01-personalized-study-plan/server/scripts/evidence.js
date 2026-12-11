// npm run evidence -> writes ../evidence/api-scenarios.md
import { createApp } from "../app.js";
import StudyGoal from "../models/StudyGoal.js";
import StudyPlan from "../models/StudyPlan.js";
import { seedReactGoal } from "./seedGoal.js";
import { startEvidence } from "./evidenceKit.js";

const fakeReply = (messages) => {
  const days = Number(messages[1].content.match(/Number of study days[^:]*: (\d+)/)?.[1] ?? 1);
  return Array.from({ length: days }, (_, i) => `Day ${i + 1}: [mock] 45 min topic study, 30 min practice, 15 min revision`).join("\n");
};

const kit = await startEvidence({ title: "Assignment 01 — Personalized Study Plan: API evidence", fakeReply });
const app = createApp();
const models = [StudyGoal, StudyPlan];
const utcDay = (n) => { const d = new Date(); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + n)); };

kit.heading("1. Seed the React goal (Hooks, Routing, Redux; today + 4; 1.5 h; Beginner)");
const goal = await seedReactGoal();
await kit.records("Seeded StudyGoal", await StudyGoal.findById(goal._id).lean());
await kit.counts(models);

kit.heading("2. Preview -> 5 days, 7.5 hours, no StudyPlan written");
const preview = (await kit.call(app, "POST", "/api/plans/preview", { goalId: goal.id })).body;
await kit.counts(models);
kit.heading("3. Regenerate (second preview) -> still no StudyPlan");
await kit.call(app, "POST", "/api/plans/preview", { goalId: goal.id });
await kit.counts(models);

kit.heading("4. Confirm the (edited) preview -> 201, one saved plan, no model call");
const confirmBody = { goalId: preview.goalId, goalVersion: preview.goalVersion, generatedPlan: preview.generatedPlan + "\n(student note: shorter Redux day)", previewId: preview.previewId };
await kit.call(app, "POST", "/api/plans/confirm", confirmBody);
await kit.counts(models);
kit.heading("5. Bonus: same previewId confirmed again -> 200, no duplicate");
await kit.call(app, "POST", "/api/plans/confirm", confirmBody);
await kit.counts(models);

kit.heading("6. Goal edited after preview -> 409");
const p2 = (await kit.call(app, "POST", "/api/plans/preview", { goalId: goal.id })).body;
await new Promise((r) => setTimeout(r, 5));
await kit.call(app, "PATCH", `/api/goals/${goal.id}`, { hoursPerDay: 2 });
await kit.call(app, "POST", "/api/plans/confirm", { goalId: p2.goalId, goalVersion: p2.goalVersion, generatedPlan: p2.generatedPlan });

kit.heading("7. Deadline today -> one-day plan");
const today = await StudyGoal.create({ subject: "JavaScript", topics: ["Closures"], deadline: utcDay(0), hoursPerDay: 1 });
await kit.call(app, "POST", "/api/plans/preview", { goalId: today.id });

kit.heading("8. Past deadline / over 30 days -> 400, model not called");
const past = await StudyGoal.create({ subject: "Past", topics: ["x"], deadline: utcDay(-1), hoursPerDay: 1 });
const far = await StudyGoal.create({ subject: "Far", topics: ["x"], deadline: utcDay(30), hoursPerDay: 1 });
await kit.call(app, "POST", "/api/plans/preview", { goalId: past.id });
await kit.call(app, "POST", "/api/plans/preview", { goalId: far.id });

kit.heading("9. Invalid ID / unknown ID -> 400 / 404");
await kit.call(app, "POST", "/api/plans/preview", { goalId: "not-an-id" });
await kit.call(app, "POST", "/api/plans/preview", { goalId: "64b7f0c2a1b2c3d4e5f60718" });

kit.heading("10. Provider failure (simulated) -> 502, no plan saved; blank confirm -> 400");
kit.failNextModelCall();
await kit.call(app, "POST", "/api/plans/preview", { goalId: today.id });
await kit.call(app, "POST", "/api/plans/confirm", { goalId: today.id, goalVersion: today.updatedAt.toISOString(), generatedPlan: "   " });
await kit.counts(models);
await kit.records("Saved StudyPlan documents (lean)", await StudyPlan.find().select("goalId title source previewId generatedPlan createdAt").lean());

await kit.finish("api-scenarios.md");
