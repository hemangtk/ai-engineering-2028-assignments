import { HttpError } from "./errors.js";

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

export function optionalText(value, label, max) {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") throw new HttpError(400, `${label} must be text`);
  if (value.length > max) throw new HttpError(400, `${label} must be at most ${max} characters`);
  return value;
}

export function validateRubric(body = {}) {
  const title = requireText(body.title, "title", 200);
  const assignmentInstructions = requireText(body.assignmentInstructions, "assignmentInstructions", 5000);
  if (!Array.isArray(body.criteria) || body.criteria.length < 1 || body.criteria.length > 10) {
    throw new HttpError(400, "criteria must be an array of 1-10 items");
  }
  const criteria = body.criteria.map((c, i) => ({
    name: requireText(c?.name, `criteria[${i}].name`, 100),
    description: requireText(c?.description, `criteria[${i}].description`, 1000),
  }));
  return { title, criteria, assignmentInstructions };
}
