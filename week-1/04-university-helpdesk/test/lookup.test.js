import { test } from "node:test";
import assert from "node:assert/strict";
import { getUniversityInformation, normalizeTopic } from "../src/lookup.js";
import { universityInformation } from "../src/data.js";
import { createUniversityInformationTool, TOOL_NAME } from "../src/tools.js";

test("every starter topic is found with its exact text", () => {
  for (const { topic, information } of universityInformation) {
    assert.deepEqual(getUniversityInformation(topic), { found: true, topic, information });
  }
});

test("normalises case, surrounding and repeated spaces", () => {
  assert.equal(normalizeTopic("  LIBRARY  "), "library");
  assert.equal(getUniversityInformation("  Fees ").information, "The semester fee payment deadline is December 5.");
});

test("simple aliases map to canonical topics", () => {
  assert.equal(getUniversityInformation("exams").topic, "examination");
  assert.equal(getUniversityInformation("Fee").topic, "fees");
  assert.equal(getUniversityInformation("late  submissions").topic, "assignments");
});

test("unknown topic returns a consistent not-found result (no invented policy)", () => {
  const r = getUniversityInformation("hostel wifi password");
  assert.equal(r.found, false);
  assert.equal(r.information, undefined);
  assert.ok(r.availableTopics.includes("library"));
});

test("starter data is frozen (read-only)", () => {
  assert.throws(() => universityInformation.push({}));
  assert.throws(() => { universityInformation[0].information = "x"; });
});

test("tool.invoke: valid topic, unknown topic, invalid argument types", async () => {
  const t = createUniversityInformationTool();
  assert.equal(t.name, TOOL_NAME);
  assert.ok(t.description.length > 40);
  assert.deepEqual(JSON.parse(await t.invoke({ topic: "attendance" })), {
    found: true, topic: "attendance", information: "Students must maintain a minimum attendance of 75%.",
  });
  assert.equal(JSON.parse(await t.invoke({ topic: "hostel" })).found, false);
  await assert.rejects(() => t.invoke({ topic: 42 }), /did not match expected schema/);
  await assert.rejects(() => t.invoke({}), /did not match expected schema/);
  await assert.rejects(() => t.invoke({ topic: "   " }), /did not match expected schema/);
});
