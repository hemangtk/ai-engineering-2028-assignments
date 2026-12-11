import { test } from "node:test";
import assert from "node:assert/strict";
import { ToolMessage } from "@langchain/core/messages";
import { validateCareerRequest } from "../src/validation.js";
import { buildProfileMessage } from "../src/prompt.js";
import { collectSearchEvidence, finalizeCareerResponse, findUrls, NO_EVIDENCE_NOTE } from "../src/evidence.js";

const valid = { targetRole: "Backend Developer", currentSkills: ["JavaScript", "Node.js"], experienceLevel: "Fresher", location: "India" };

test("validation: accepts the brief example and an empty skills array", () => {
  assert.deepEqual(validateCareerRequest(valid).errors, []);
  const { errors, value } = validateCareerRequest({ ...valid, currentSkills: [] });
  assert.deepEqual(errors, []);
  assert.deepEqual(value.currentSkills, []);
});

test("validation: missing target role and bad skills are rejected", () => {
  const { targetRole, ...noRole } = valid;
  assert.ok(validateCareerRequest(noRole).errors.some((e) => e.includes("targetRole")));
  assert.ok(validateCareerRequest({ ...valid, targetRole: "  " }).errors.length);
  assert.ok(validateCareerRequest({ ...valid, currentSkills: "Node.js" }).errors.length);
  assert.ok(validateCareerRequest({ ...valid, currentSkills: ["ok", 5] }).errors.length);
  assert.ok(validateCareerRequest({ ...valid, currentSkills: ["ok", " "] }).errors.length);
  assert.ok(validateCareerRequest({ ...valid, location: 3 }).errors.length);
});

test("validation: weeksAvailable bonus must be an integer 1-52", () => {
  assert.equal(validateCareerRequest({ ...valid, weeksAvailable: 8 }).value.weeksAvailable, 8);
  for (const w of [0, 53, 2.5, "4", -1]) assert.ok(validateCareerRequest({ ...valid, weeksAvailable: w }).errors.length, String(w));
});

test("validation: skills are trimmed and de-duplicated case-insensitively", () => {
  const { value } = validateCareerRequest({ ...valid, currentSkills: [" Node.js", "node.js", "SQL"] });
  assert.deepEqual(value.currentSkills, ["Node.js", "SQL"]);
});

test("profile message: delimited data, default 4 weeks, adapts to weeksAvailable, beginner for empty skills", () => {
  const m = buildProfileMessage({ ...valid, currentSkills: [], weeksAvailable: undefined });
  assert.match(m, /<target_role>\nBackend Developer\n<\/target_role>/);
  assert.match(m, /Roadmap length: 4 weeks/);
  assert.match(m, /treat as a beginner/);
  assert.match(buildProfileMessage({ ...valid, weeksAvailable: 6 }), /Roadmap length: 6 weeks \(the student has/);
});

const searchMsg = (content, status) =>
  new ToolMessage({ content, tool_call_id: "1", name: "tavily_search", ...(status ? { status } : {}) });

test("evidence: counts successful searches and collects result URLs", () => {
  const ev = collectSearchEvidence([
    searchMsg(JSON.stringify({ results: [{ url: "https://jobs.example.com/a" }, { url: "https://example.org/b/" }] })),
    searchMsg(JSON.stringify({ error: "Tavily API error 401" })),
    searchMsg("boom", "error"),
  ]);
  assert.equal(ev.searchCalls, 3);
  assert.equal(ev.successfulSearches, 1);
  assert.equal(ev.failedSearches, 2);
  assert.ok(ev.urls.has("https://jobs.example.com/a"));
  assert.ok(ev.urls.has("https://example.org/b"));
});

test("finalize: discloses missing evidence and flags unretrieved links", () => {
  const none = collectSearchEvidence([]);
  assert.ok(finalizeCareerResponse("Plan", none).includes(NO_EVIDENCE_NOTE));
  const ev = collectSearchEvidence([searchMsg(JSON.stringify({ results: [{ url: "https://jobs.example.com/a" }] }))]);
  const ok = finalizeCareerResponse("See https://jobs.example.com/a.", ev);
  assert.equal(ok, "See https://jobs.example.com/a.");
  const flagged = finalizeCareerResponse("See https://jobs.example.com/a and https://made-up.example/x", ev);
  assert.match(flagged, /could not be verified: https:\/\/made-up\.example\/x/);
  assert.deepEqual(findUrls("a (https://x.io/p), b https://y.io."), ["https://x.io/p", "https://y.io"]);
});

test("real TavilySearch tool constructs offline with the expected name and config", async () => {
  const { createSearchTool, SEARCH_TOOL_NAME } = await import("../src/searchTool.js");
  const t = createSearchTool({ apiKey: "test-key-not-real" });
  assert.equal(t.name, SEARCH_TOOL_NAME);
  assert.equal(t.maxResults, 5);
  assert.throws(() => createSearchTool({ apiKey: "" }));
});
