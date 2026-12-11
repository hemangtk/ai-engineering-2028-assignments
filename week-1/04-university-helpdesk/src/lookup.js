import { universityInformation } from "./data.js";

/**
 * Deterministic aliases for common word forms. This is plain string matching,
 * not semantic search: paraphrase understanding is the model's job; this map
 * only absorbs simple variants of the canonical topic names.
 */
const ALIASES = Object.freeze({
  exam: "examination",
  exams: "examination",
  examinations: "examination",
  "end-term exams": "examination",
  fee: "fees",
  "fee payment": "fees",
  "semester fees": "fees",
  assignment: "assignments",
  "late submission": "assignments",
  "late submissions": "assignments",
  scholarships: "scholarship",
  "merit scholarship": "scholarship",
  "library hours": "library",
});

export function normalizeTopic(topic) {
  return String(topic ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

export function listTopics(data = universityInformation) {
  return data.map((entry) => entry.topic);
}

/**
 * Looks up one topic. Returns a found result with the exact stored text, or a
 * consistent not-found result (never an invented policy).
 */
export function getUniversityInformation(topic, data = universityInformation) {
  const normalized = normalizeTopic(topic);
  const canonical = ALIASES[normalized] ?? normalized;
  const entry = data.find((item) => item.topic === canonical);
  if (entry) {
    return { found: true, topic: entry.topic, information: entry.information };
  }
  return {
    found: false,
    topic: normalized,
    message: `No university information is recorded for "${normalized}".`,
    availableTopics: listTopics(data),
  };
}
