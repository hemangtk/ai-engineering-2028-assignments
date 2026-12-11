import { HttpError } from "./errors.js";
import { EXPERIENCE_LEVELS } from "../models/InterviewProfile.js";
import { RUBRICS } from "../models/PracticeSet.js";

const OBJECT_ID = /^[a-f\d]{24}$/i;

export function requireObjectId(value, label = "ID") {
  if (typeof value !== "string" || !OBJECT_ID.test(value)) {
    throw new HttpError(400, `A valid ${label} is required`);
  }
  return value;
}

export function requireText(value, label, max) {
  if (typeof value !== "string" || !value.trim()) throw new HttpError(400, `${label} is required`);
  const text = value.trim();
  if (text.length > max) throw new HttpError(400, `${label} must be at most ${max} characters`);
  return text;
}

export function validateProfile(body = {}) {
  const role = requireText(body.role, "role", 100);
  if (!EXPERIENCE_LEVELS.includes(body.experienceLevel)) {
    throw new HttpError(400, `experienceLevel must be one of ${EXPERIENCE_LEVELS.join(", ")}`);
  }
  // Accept an array or a comma-separated string from simple forms.
  const raw = Array.isArray(body.topics) ? body.topics : typeof body.topics === "string" ? body.topics.split(",") : null;
  if (!raw || raw.some((t) => typeof t !== "string")) throw new HttpError(400, "topics must be a list of strings");
  const topics = raw.map((t) => t.trim()).filter(Boolean);
  if (topics.length < 1 || topics.length > 10) throw new HttpError(400, "Provide 1-10 topics");
  if (topics.some((t) => t.length > 60)) throw new HttpError(400, "Each topic must be at most 60 characters");
  return { role, experienceLevel: body.experienceLevel, topics };
}

export function requireQuestionCount(value) {
  if (!Number.isInteger(value) || value < 1 || value > 10) {
    throw new HttpError(400, "questionCount must be an integer from 1 to 10");
  }
  return value;
}

export function optionalRubric(value) {
  if (value === undefined) return "conceptual";
  if (!RUBRICS.includes(value)) throw new HttpError(400, `rubric must be one of ${RUBRICS.join(", ")}`);
  return value;
}
