import { HttpError } from "./errors.js";

const OBJECT_ID = /^[a-f\d]{24}$/i;
const PREVIEW_ID = /^[A-Za-z0-9_-]{1,100}$/;

export function requireObjectId(value, label = "ID") {
  if (typeof value !== "string" || !OBJECT_ID.test(value)) {
    throw new HttpError(400, `A valid ${label} is required`);
  }
  return value;
}

export function optionalPreviewId(value) {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string" || !PREVIEW_ID.test(value)) {
    throw new HttpError(400, "previewId must be 1-100 letters, digits, - or _");
  }
  return value;
}
