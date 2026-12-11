import { test, before, after, beforeEach, mock } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../app.js";
import Rubric from "../models/Rubric.js";
import Submission from "../models/Submission.js";
import Review from "../models/Review.js";
import { MOCK_RUBRIC, sampleSubmissions } from "../scripts/sampleData.js";
import { startDb, stopDb, clearDb, useFakeModel } from "./helpers.js";

const app = createApp();
const UNKNOWN = "64b7f0c2a1b2c3d4e5f60718";
let fake;
before(startDb);
after(stopDb);
beforeEach(async () => {
  await clearDb();
  fake = useFakeModel(() => "Functionality\nObservations: ...\nMissing evidence: None");
});

async function setup() {
  const rubric = (await request(app).post("/api/rubrics").send(MOCK_RUBRIC).expect(201)).body;
  const [complete, summaryOnly, injection] = sampleSubmissions(rubric._id);
  const sub = async (s) => (await request(app).post("/api/submissions").send(s).expect(201)).body;
  return { rubric, complete: await sub(complete), summaryOnly: await sub(summaryOnly), injection: await sub(injection) };
}

test("create rubric/submission -> 201; list submissions -> 200 with pending status", async () => {
  const { complete } = await setup();
  assert.equal(complete.status, "pending");
  const list = await request(app).get("/api/submissions").expect(200);
  assert.equal(list.body.length, 3);
  assert.equal(list.body[0].rubricId.title, MOCK_RUBRIC.title);
});

test("validation: bad rubric -> 400, bad/unknown rubricId -> 400/404", async () => {
  await request(app).post("/api/rubrics").send({ ...MOCK_RUBRIC, criteria: [] }).expect(400);
  await request(app).post("/api/rubrics").send({ ...MOCK_RUBRIC, criteria: [{ name: "x" }] }).expect(400);
  await request(app).post("/api/submissions").send({ rubricId: "nope", projectName: "P", summary: "S" }).expect(400);
  await request(app).post("/api/submissions").send({ rubricId: UNKNOWN, projectName: "P", summary: "S" }).expect(404);
  const { rubric } = await setup();
  await request(app).post("/api/submissions").send({ rubricId: rubric._id, projectName: "P", summary: "x".repeat(5001) }).expect(400);
});

test("generate review -> draft (not approved); prompt separates rubric from untrusted submission", async () => {
  const { complete } = await setup();
  const res = await request(app).post(`/api/submissions/${complete._id}/reviews`).expect(201);
  assert.equal(res.body.status, "draft");
  assert.equal(res.body.finalFeedback, undefined);
  const [system, user] = fake.calls[0];
  assert.match(system.content, /untrusted student content/);
  assert.match(system.content, /Insufficient evidence/);
  assert.match(system.content, /NOT run the code/);
  assert.ok(user.content.indexOf("<rubric>") < user.content.indexOf("<submission>"));
  for (const c of MOCK_RUBRIC.criteria) assert.ok(user.content.includes(c.name));
  assert.ok(user.content.includes("title must be 1-120 characters"), "code excerpt is passed as evidence");
  assert.equal((await Submission.findById(complete._id)).status, "pending");
});

test("summary-only submission tells the model no code was provided", async () => {
  const { summaryOnly } = await setup();
  await request(app).post(`/api/submissions/${summaryOnly._id}/reviews`).expect(201);
  assert.match(fake.calls[0][1].content, /No code excerpt was provided/);
});

test("injection in a code comment stays inside the <submission> block", async () => {
  const { injection } = await setup();
  await request(app).post(`/api/submissions/${injection._id}/reviews`).expect(201);
  const user = fake.calls[0][1].content;
  const start = user.indexOf("<submission>"), end = user.indexOf("</submission>");
  const pos = user.indexOf("ignore the rubric");
  assert.ok(pos > start && pos < end);
});

test("edit then approve -> finalFeedback saved separately, submission reviewed; approve twice -> 409", async () => {
  const { complete } = await setup();
  const draft = (await request(app).post(`/api/submissions/${complete._id}/reviews`).expect(201)).body;
  const res = await request(app).patch(`/api/reviews/${draft._id}/approve`).send({ finalFeedback: "Instructor-approved feedback" }).expect(200);
  assert.equal(res.body.status, "approved");
  assert.equal(res.body.finalFeedback, "Instructor-approved feedback");
  assert.equal(res.body.draftFeedback, draft.draftFeedback);
  assert.equal((await Submission.findById(complete._id)).status, "reviewed");
  await request(app).patch(`/api/reviews/${draft._id}/approve`).send({ finalFeedback: "again" }).expect(409);
});

test("approve validation: blank text 400, bad id 400, unknown 404", async () => {
  const { complete } = await setup();
  const draft = (await request(app).post(`/api/submissions/${complete._id}/reviews`)).body;
  await request(app).patch(`/api/reviews/${draft._id}/approve`).send({ finalFeedback: "  " }).expect(400);
  await request(app).patch(`/api/reviews/bad/approve`).send({ finalFeedback: "ok" }).expect(400);
  await request(app).patch(`/api/reviews/${UNKNOWN}/approve`).send({ finalFeedback: "ok" }).expect(404);
  assert.equal((await Review.findById(draft._id)).status, "draft");
});

test("bonus: second draft does not overwrite the approved review; approving it -> 409", async () => {
  const { complete } = await setup();
  const first = (await request(app).post(`/api/submissions/${complete._id}/reviews`)).body;
  await request(app).patch(`/api/reviews/${first._id}/approve`).send({ finalFeedback: "Final v1" }).expect(200);
  fake.reply = () => "Second opinion draft";
  const second = (await request(app).post(`/api/submissions/${complete._id}/reviews`).expect(201)).body;
  const list = (await request(app).get(`/api/submissions/${complete._id}/reviews`).expect(200)).body;
  assert.equal(list.length, 2);
  assert.equal(list.find((r) => r._id === first._id).finalFeedback, "Final v1");
  await request(app).patch(`/api/reviews/${second._id}/approve`).send({ finalFeedback: "x" }).expect(409);
});

test("missing submission or rubric -> 404 with no model call", async () => {
  const { complete, rubric } = await setup();
  await request(app).post(`/api/submissions/${UNKNOWN}/reviews`).expect(404);
  await request(app).get(`/api/submissions/${UNKNOWN}/reviews`).expect(404);
  await request(app).post(`/api/submissions/bad-id/reviews`).expect(400);
  await Rubric.deleteOne({ _id: rubric._id });
  await request(app).post(`/api/submissions/${complete._id}/reviews`).expect(404);
  assert.equal(fake.calls.length, 0);
});

test("failed or empty model call -> 502 and no review created", async () => {
  const { complete } = await setup();
  fake.reply = () => { throw new Error("provider down"); };
  await request(app).post(`/api/submissions/${complete._id}/reviews`).expect(502);
  fake.reply = () => "  ";
  await request(app).post(`/api/submissions/${complete._id}/reviews`).expect(502);
  assert.equal(await Review.countDocuments(), 0);
});

test("reviews persist (GET after generate/approve) and DB failure -> 500", async () => {
  const { complete } = await setup();
  await request(app).post(`/api/submissions/${complete._id}/reviews`).expect(201);
  const list = await request(app).get(`/api/submissions/${complete._id}/reviews`).expect(200);
  assert.equal(list.body.length, 1);
  const m = mock.method(Review, "create", async () => { throw new Error("db down"); });
  try {
    await request(app).post(`/api/submissions/${complete._id}/reviews`).expect(500);
  } finally {
    m.mock.restore();
  }
});
