import { HttpError } from "./errors.js";

// Deterministic business rules for AI plans. These are enforced in
// JavaScript BEFORE the model is called; a prompt instruction alone can't
// guarantee them.
export const MAX_PLAN_DAYS = 30;
export const MAX_PLAN_LENGTH = 50000; // same limit as StudyPlan.generatedPlan

const DAY_MS = 24 * 60 * 60 * 1000;

// Midnight UTC of the calendar day that contains `date`.
function utcDay(date) {
  const d = new Date(date);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

// Number of study days, counting today AND the deadline day (inclusive).
// Deadline today -> 1. Deadline yesterday -> 0. Time of day is ignored.
export function calculateStudyDays(deadline, now = new Date()) {
  return Math.round((utcDay(deadline) - utcDay(now)) / DAY_MS) + 1;
}

// Returns { days, availableHours } or throws HttpError(400).
export function getPlanWindow(goal, now = new Date()) {
  const deadline = new Date(goal.deadline);
  if (Number.isNaN(deadline.getTime())) {
    throw new HttpError(400, "Study goal has an invalid deadline");
  }
  const days = calculateStudyDays(deadline, now);
  if (days < 1) {
    throw new HttpError(400, "Study goal deadline has already passed");
  }
  if (days > MAX_PLAN_DAYS) {
    throw new HttpError(400, `AI plans currently support up to ${MAX_PLAN_DAYS} days`);
  }
  // Round to 2 decimals to avoid floating point noise (e.g. 0.1 * 3).
  const availableHours = Math.round(days * goal.hoursPerDay * 100) / 100;
  return { days, availableHours };
}
