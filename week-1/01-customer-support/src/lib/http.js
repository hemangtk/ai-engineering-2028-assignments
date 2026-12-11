/** Shared Express error handling: malformed JSON -> 400, everything else -> 500. */
export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must be valid JSON" });
  }
  if (err?.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large" });
  }
  console.error("Unexpected server error:", err?.message);
  return res.status(500).json({ error: "Internal server error" });
}

export function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/**
 * Validates that body[field] is a non-blank string within maxLength.
 * Pushes human-readable messages into `errors`; returns the trimmed value.
 */
export function readRequiredString(body, field, errors, { maxLength = 2000 } = {}) {
  const value = body?.[field];
  if (typeof value !== "string") {
    errors.push(`${field} is required and must be a string`);
    return undefined;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    errors.push(`${field} must not be empty`);
    return undefined;
  }
  if (trimmed.length > maxLength) {
    errors.push(`${field} must be at most ${maxLength} characters`);
    return undefined;
  }
  return trimmed;
}
