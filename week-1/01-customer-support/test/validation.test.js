import { test } from "node:test";
import assert from "node:assert/strict";
import { validateSupportRequest } from "../src/validation.js";

const valid = { customerName: "Rahul", complaint: "I received a damaged product yesterday.", tone: "professional" };

test("accepts a valid request and normalises tone case", () => {
  const { errors, value } = validateSupportRequest({ ...valid, tone: "  Friendly " });
  assert.deepEqual(errors, []);
  assert.equal(value.tone, "friendly");
});

test("accepts all three supported tones", () => {
  for (const tone of ["professional", "friendly", "apologetic"]) {
    assert.deepEqual(validateSupportRequest({ ...valid, tone }).errors, []);
  }
});

test("rejects empty / whitespace / missing / non-string fields", () => {
  assert.ok(validateSupportRequest({ ...valid, complaint: "" }).errors.length);
  assert.ok(validateSupportRequest({ ...valid, complaint: "   " }).errors.length);
  assert.ok(validateSupportRequest({ ...valid, customerName: undefined }).errors.length);
  assert.ok(validateSupportRequest({ ...valid, customerName: 42 }).errors.length);
  assert.ok(validateSupportRequest({ ...valid, tone: "sarcastic" }).errors.length);
  assert.ok(validateSupportRequest(null).errors.length);
  assert.ok(validateSupportRequest(["x"]).errors.length);
});

test("rejects overly long complaints", () => {
  assert.ok(validateSupportRequest({ ...valid, complaint: "a".repeat(2001) }).errors.length);
});
