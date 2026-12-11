import { test, before, after, beforeEach, mock } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../app.js";
import StudyGoal from "../models/StudyGoal.js";
import StudyPlan from "../models/StudyPlan.js";
import { seedReactGoal } from "../scripts/seedGoal.js";
import { startDb, stopDb, clearDb, useFakeModel } from "./helpers.js";

const app = createApp();
let fake;
before(startDb);
after(stopDb);
beforeEach(async () => {
  await clearDb();
  fake = useFakeModel();
});

function daysFromToday(n) {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + n));
}
const preview = (goalId) => request(app).post("/api/plans/preview").send({ goalId });

test("preview returns 5 days / 7.5 hours and creates no StudyPlan", async () => {
  const goal = await seedReactGoal();
  const res = await preview(goal.id).expect(200);
  assert.equal(res.body.goalId, goal.id);
  assert.equal(res.body.days, 5);
  assert.equal(res.body.availableHours, 7.5);
  assert.equal(res.body.goalVersion, goal.updatedAt.toISOString());
  assert.match(res.body.generatedPlan, /Day 1/);
  assert.equal(await StudyPlan.countDocuments(), 0);

  // The prompt contains the database values, computed in JS.
  const [system, user] = fake.calls[0];
  assert.equal(system.role, "system");
  for (const s of ["Hooks, Routing, Redux", "Beginner", "Hours per day: 1.5", "Total available hours: 7.5", "Number of study days (today and the deadline included): 5"]) {
    assert.ok(user.content.includes(s), `prompt should include ${s}`);
  }
});

test("regenerate (second preview) still creates no StudyPlan", async () => {
  const goal = await seedReactGoal();
  await preview(goal.id).expect(200);
  await preview(goal.id).expect(200);
  assert.equal(fake.calls.length, 2);
  assert.equal(await StudyPlan.countDocuments(), 0);
});

test("deadline today -> one-day preview", async () => {
  const goal = await StudyGoal.create({ subject: "JS", topics: ["Closures"], deadline: daysFromToday(0), hoursPerDay: 2 });
  const res = await preview(goal.id).expect(200);
  assert.equal(res.body.days, 1);
  assert.equal(res.body.availableHours, 2);
});

test("past deadline or >30 days -> 400 and no model call", async () => {
  const past = await StudyGoal.create({ subject: "Old", topics: ["x"], deadline: daysFromToday(-1), hoursPerDay: 1 });
  const far = await StudyGoal.create({ subject: "Far", topics: ["x"], deadline: daysFromToday(30), hoursPerDay: 1 });
  await preview(past.id).expect(400);
  await preview(far.id).expect(400);
  assert.equal(fake.calls.length, 0);
});

test("invalid ID -> 400, unknown ID -> 404 (no model call)", async () => {
  await preview("not-an-id").expect(400);
  await request(app).post("/api/plans/preview").send({}).expect(400);
  await preview("64b7f0c2a1b2c3d4e5f60718").expect(404);
  assert.equal(fake.calls.length, 0);
});

test("empty model answer or provider error -> 502 and no plan", async () => {
  const goal = await seedReactGoal();
  fake.reply = () => "   ";
  await preview(goal.id).expect(502);
  fake.reply = () => { throw new Error("quota exceeded"); };
  await preview(goal.id).expect(502);
  assert.equal(await StudyPlan.countDocuments(), 0);
});

test("confirm saves exactly one ai plan for the goal without calling the model", async () => {
  const goal = await seedReactGoal();
  const p = (await preview(goal.id)).body;
  const callsAfterPreview = fake.calls.length;
  const edited = p.generatedPlan + "\n(edited by student)";
  const res = await request(app).post("/api/plans/confirm")
    .send({ goalId: p.goalId, goalVersion: p.goalVersion, generatedPlan: edited }).expect(201);
  assert.equal(res.body.source, "ai");
  assert.equal(res.body.goalId, goal.id);
  assert.equal(res.body.generatedPlan, edited);
  assert.equal(await StudyPlan.countDocuments({ goalId: goal._id }), 1);
  assert.equal(fake.calls.length, callsAfterPreview);
});

test("goal edited after preview -> 409, nothing saved", async () => {
  const goal = await seedReactGoal();
  const p = (await preview(goal.id)).body;
  await new Promise((r) => setTimeout(r, 5));
  await request(app).patch(`/api/goals/${goal.id}`).send({ hoursPerDay: 3 }).expect(200);
  const res = await request(app).post("/api/plans/confirm")
    .send({ goalId: p.goalId, goalVersion: p.goalVersion, generatedPlan: p.generatedPlan }).expect(409);
  assert.match(res.body.error, /new preview/);
  assert.equal(await StudyPlan.countDocuments(), 0);
});

test("confirm validation: blank, too long, missing version, bad/unknown ID", async () => {
  const goal = await seedReactGoal();
  const v = goal.updatedAt.toISOString();
  const confirm = (body) => request(app).post("/api/plans/confirm").send(body);
  await confirm({ goalId: goal.id, goalVersion: v, generatedPlan: "   " }).expect(400);
  await confirm({ goalId: goal.id, goalVersion: v, generatedPlan: "x".repeat(50001) }).expect(400);
  await confirm({ goalId: goal.id, generatedPlan: "Day 1" }).expect(400);
  await confirm({ goalId: "123", goalVersion: v, generatedPlan: "Day 1" }).expect(400);
  await confirm({ goalId: "64b7f0c2a1b2c3d4e5f60718", goalVersion: v, generatedPlan: "Day 1" }).expect(404);
  await confirm({ goalId: goal.id, goalVersion: v, generatedPlan: "x".repeat(50000) }).expect(201);
  assert.equal(await StudyPlan.countDocuments(), 1);
});

test("confirm revalidates the deadline (expired since preview -> 400)", async () => {
  const goal = await StudyGoal.create({ subject: "Old", topics: ["x"], deadline: daysFromToday(-1), hoursPerDay: 1 });
  await request(app).post("/api/plans/confirm")
    .send({ goalId: goal.id, goalVersion: goal.updatedAt.toISOString(), generatedPlan: "Day 1" }).expect(400);
  assert.equal(await StudyPlan.countDocuments(), 0);
});

test("bonus: confirming the same previewId twice saves one plan", async () => {
  const goal = await seedReactGoal();
  const p = (await preview(goal.id)).body;
  const body = { goalId: p.goalId, goalVersion: p.goalVersion, generatedPlan: p.generatedPlan, previewId: p.previewId };
  const first = await request(app).post("/api/plans/confirm").send(body).expect(201);
  const second = await request(app).post("/api/plans/confirm").send(body).expect(200);
  assert.equal(second.body._id, first.body._id);
  assert.equal(await StudyPlan.countDocuments(), 1);
});

test("database failure -> 500 (not 502)", async () => {
  const goal = await seedReactGoal();
  const m = mock.method(StudyGoal, "findById", async () => { throw new Error("connection lost"); });
  try {
    const res = await preview(goal.id).expect(500);
    assert.equal(res.body.error, "Server error");
    assert.equal(fake.calls.length, 0);
  } finally {
    m.mock.restore();
  }
});
