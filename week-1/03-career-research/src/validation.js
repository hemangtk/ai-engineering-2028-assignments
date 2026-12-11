import { isPlainObject, readRequiredString } from "./lib/http.js";

export const MAX_SKILLS = 50;

/**
 * Validates POST /career/analyze. currentSkills must be an array of
 * non-blank strings (an empty array is allowed = beginner).
 * Bonus: optional integer weeksAvailable between 1 and 52.
 */
export function validateCareerRequest(body) {
  const errors = [];
  if (!isPlainObject(body)) return { errors: ["Request body must be a JSON object"] };

  const targetRole = readRequiredString(body, "targetRole", errors, { maxLength: 100 });
  const experienceLevel = readRequiredString(body, "experienceLevel", errors, { maxLength: 50 });
  const location = readRequiredString(body, "location", errors, { maxLength: 100 });

  let currentSkills;
  if (!Array.isArray(body.currentSkills)) {
    errors.push("currentSkills is required and must be an array of strings (it may be empty)");
  } else if (body.currentSkills.length > MAX_SKILLS) {
    errors.push(`currentSkills may contain at most ${MAX_SKILLS} items`);
  } else if (!body.currentSkills.every((s) => typeof s === "string" && s.trim() && s.length <= 60)) {
    errors.push("every item in currentSkills must be a non-empty string (max 60 characters)");
  } else {
    const seen = new Set();
    currentSkills = body.currentSkills
      .map((s) => s.trim())
      .filter((s) => (seen.has(s.toLowerCase()) ? false : seen.add(s.toLowerCase())));
  }

  let weeksAvailable;
  if (body.weeksAvailable !== undefined && body.weeksAvailable !== null) {
    if (!Number.isInteger(body.weeksAvailable) || body.weeksAvailable < 1 || body.weeksAvailable > 52) {
      errors.push("weeksAvailable must be an integer between 1 and 52");
    } else {
      weeksAvailable = body.weeksAvailable;
    }
  }

  if (errors.length > 0) return { errors };
  return { errors, value: { targetRole, currentSkills, experienceLevel, location, weeksAvailable } };
}
