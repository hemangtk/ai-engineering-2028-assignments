import { randomUUID } from "node:crypto";
import StudyGoal from "../models/StudyGoal.js";
import StudyPlan from "../models/StudyPlan.js";
import { generateStudyPlan } from "../services/planner.service.js";
import { getPlanWindow, MAX_PLAN_LENGTH } from "../utils/planDates.js";
import { HttpError } from "../utils/errors.js";
import { requireObjectId, optionalPreviewId } from "../utils/validation.js";

async function findGoalOr404(goalId) {
  const goal = await StudyGoal.findById(goalId);
  if (!goal) throw new HttpError(404, "Study goal not found");
  return goal;
}

// POST /api/plans/preview  { goalId }
// Generates a plan with the model but does NOT write to MongoDB.
export async function previewPlan(req, res) {
  const goalId = requireObjectId(req.body?.goalId, "goal ID"); // 400
  const goal = await findGoalOr404(goalId); // 404 (500 if DB fails)

  // Hours and deadline come from the database, never from the client.
  const { days, availableHours } = getPlanWindow(goal); // 400 before any model call

  const generatedPlan = await generateStudyPlan(goal, days, availableHours); // 502 on failure

  res.json({
    goalId: goal._id.toString(),
    days,
    availableHours,
    goalVersion: goal.updatedAt.toISOString(), // lets confirm detect edits
    previewId: randomUUID(), // bonus: idempotency key for confirm
    generatedPlan,
  });
}

// POST /api/plans/confirm  { goalId, goalVersion, generatedPlan, previewId? }
// Saves the student-approved (possibly edited) draft. No model call here.
export async function confirmPlan(req, res) {
  const body = req.body ?? {};
  const goalId = requireObjectId(body.goalId, "goal ID");
  const previewId = optionalPreviewId(body.previewId);

  if (typeof body.goalVersion !== "string" || Number.isNaN(Date.parse(body.goalVersion))) {
    throw new HttpError(400, "goalVersion from the preview is required");
  }
  if (typeof body.generatedPlan !== "string" || !body.generatedPlan.trim()) {
    throw new HttpError(400, "Plan text must not be blank");
  }
  const generatedPlan = body.generatedPlan.trim();
  if (generatedPlan.length > MAX_PLAN_LENGTH) {
    throw new HttpError(400, `Plan text must be at most ${MAX_PLAN_LENGTH} characters`);
  }

  // Bonus: the same preview confirmed twice (double click, retry) returns
  // the plan that was already saved instead of creating a duplicate.
  if (previewId) {
    const existing = await StudyPlan.findOne({ previewId, goalId });
    if (existing) return res.status(200).json(existing);
  }

  // Revalidate against the CURRENT database state.
  const goal = await findGoalOr404(goalId);
  if (goal.updatedAt.toISOString() !== new Date(body.goalVersion).toISOString()) {
    throw new HttpError(409, "The goal changed after this preview. Generate a new preview.");
  }
  getPlanWindow(goal); // the deadline may have passed since the preview

  try {
    const plan = await StudyPlan.create({
      goalId: goal._id,
      title: `AI Study Plan: ${goal.subject}`.slice(0, 120),
      generatedPlan,
      source: "ai",
      previewId,
      tasks: [],
    });
    return res.status(201).json(plan);
  } catch (error) {
    // Two confirms raced past findOne: the unique index stopped the second one.
    if (error.code === 11000 && previewId) {
      const existing = await StudyPlan.findOne({ previewId, goalId });
      if (existing) return res.status(200).json(existing);
      throw new HttpError(409, "This preview ID was already used for another goal");
    }
    throw error;
  }
}
