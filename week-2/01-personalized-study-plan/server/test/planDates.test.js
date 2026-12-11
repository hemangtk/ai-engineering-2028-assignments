import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateStudyDays, getPlanWindow } from "../utils/planDates.js";
import { buildSeedGoal } from "../scripts/seedGoal.js";

const now = new Date("2026-12-11T15:30:00Z");

test("deadline four days after today -> 5 inclusive days, 7.5 hours", () => {
  const goal = { deadline: "2026-12-15T00:00:00Z", hoursPerDay: 1.5 };
  assert.deepEqual(getPlanWindow(goal, now), { days: 5, availableHours: 7.5 });
});

test("deadline today -> one-day plan (time of day ignored)", () => {
  assert.equal(calculateStudyDays("2026-12-11T00:00:00Z", now), 1);
  assert.equal(calculateStudyDays("2026-12-11T23:59:59Z", new Date("2026-12-11T00:00:01Z")), 1);
});

test("past deadline is rejected with 400", () => {
  assert.throws(() => getPlanWindow({ deadline: "2026-12-10", hoursPerDay: 2 }, now), { status: 400 });
});

test("30 days allowed, 31 days rejected", () => {
  assert.equal(getPlanWindow({ deadline: "2027-01-09", hoursPerDay: 1 }, now).days, 30);
  assert.throws(() => getPlanWindow({ deadline: "2027-01-10", hoursPerDay: 1 }, now), { status: 400 });
});

test("calculation works across month/year boundaries", () => {
  assert.equal(calculateStudyDays("2027-01-02", new Date("2026-12-31T22:00:00Z")), 3);
});

test("seed goal matches the brief (React, today + 4, 1.5h, Beginner)", () => {
  const goal = buildSeedGoal(now);
  assert.deepEqual(goal.topics, ["Hooks", "Routing", "Redux"]);
  assert.equal(goal.proficiency, "Beginner");
  assert.deepEqual(getPlanWindow(goal, now), { days: 5, availableHours: 7.5 });
});
