# Week 2 · Assignment 03 — AI Project Submission Review Dashboard

An independent MERN mini-app for an instructor or TA. The instructor saves a rubric and enters a synthetic
submission (a summary plus an optional code excerpt). The AI writes a **draft** review, and the instructor edits it
and **explicitly approves** it. Approved feedback is stored separately from the AI draft.

## Submission checklist (Week 2)

- [x] Separate folder for this assignment — `week-2/03-ai-project-reviewer/`
- [x] Source code, package manifests (`server/`, `client/` + lockfiles), `.gitignore`, `server/.env.example`, setup README with API contracts (this file)
- [x] At least five tested scenarios, including negative cases — see [Test scenarios](#test-scenarios); automated in `server/test/reviewer.api.test.js`
- [x] Sanitized request/response evidence — [`evidence/api-scenarios.md`](evidence/api-scenarios.md), produced by `npm run evidence` (**real Gemini run against MongoDB Atlas**, database `project_reviewer_w2a3`)
- [x] Real-key evidence and dashboard screenshots: draft generation, edit and approve, the 409 on a second approval, and a refresh — 7 screenshots in [`evidence/screenshots/`](evidence/screenshots/) and a 33 s demo video [`evidence/demo.webm`](evidence/demo.webm). See [Screenshots](#screenshots).
- [x] Evidence of MongoDB persistence — document counts and the submission status after approval are in `evidence/api-scenarios.md` (MongoDB Atlas)
- [x] Evidence of real model invocation and persistence in your own database — MongoDB Atlas M0 cluster `ai-assignments` (ap-south-1), database `project_reviewer_w2a3`: `npm run evidence` and the real server + Vite client ran against Atlas ([Atlas run](#atlas-run)); the stored data is shown in [`evidence/atlas-records.md`](evidence/atlas-records.md) and `evidence/screenshots/atlas-data-explorer.png`, a view rendered from live Node-driver queries (not a screenshot of the Atlas web UI or the Compass GUI)
- [x] No real secrets or private data — the rubric and submissions are synthetic (`scripts/sampleData.js`), only placeholder keys are used, and key-like strings are redacted in the evidence
- [x] Explanation of what the model does vs what JavaScript/database logic enforces — see the [section below](#what-the-model-does-vs-what-javascript--mongodb-enforce)

## Screenshots

Screenshots were captured on 2026-12-12 from live local runs with `gemini-3.5-flash-lite` and an in-memory MongoDB (mongodb-memory-server). The real server (`npm start`, real key) and the Vite client (`npm run dev`) were driven with Playwright in Chrome; the dark caption in each image says what the step shows. The repeat-approval 409 was produced by opening the same submission in a second tab before approving, approving in the first tab, then approving again in the second.

![AI draft generated](evidence/screenshots/02-ai-draft-generated.png)

![Edited and approved](evidence/screenshots/03-edited-and-approved.png)

![Second approval: HTTP 409](evidence/screenshots/04-repeat-approval-409.png)

Demo video (33 s): [`evidence/demo.webm`](evidence/demo.webm) — open a submission, generate a draft, edit, approve, refresh.

### Atlas run

On 2026-12-12 the app was run against **MongoDB Atlas** (M0 cluster `ai-assignments`, ap-south-1, database
`project_reviewer_w2a3`; `MONGO_URI=mongodb+srv://<user>:<password>@ai-assignments.<id>.mongodb.net/project_reviewer_w2a3`
in the gitignored `server/.env`): `npm run evidence`, `npm run seed`, then `npm start` + the Vite client driven with
Playwright (a new synthetic submission entered in the UI, AI draft, edit + approve, refresh). Screenshots:
`atlas-run-01-ai-draft-saved-to-atlas.png`, `atlas-run-02-approved-in-atlas.png`, `atlas-run-03-approved-after-refresh.png`.
Afterwards the database was queried live with the Node driver (collections, counts, `collection.indexes()`, newest
documents) and rendered as an Atlas Data Explorer–style page — [`evidence/atlas-records.md`](evidence/atlas-records.md)
has the same data as text. This is not the Atlas web UI or Compass: GUI apps could not be driven here.

![Atlas data (driver-rendered view)](evidence/screenshots/atlas-data-explorer.png)

![Atlas run: approved feedback stored in Atlas](evidence/screenshots/atlas-run-02-approved-in-atlas.png)

## Setup and run (Node 20+)

1. `cd server && cp .env.example .env`, then set `MONGO_URI` and `GEMINI_API_KEY`.
2. `npm install && npm run seed`. This adds the mock rubric (functionality, validation, error handling, code organization) and three synthetic submissions: a complete one, a summary-only one, and one with an injection comment.
3. `npm run dev` starts the API on port 8001.
4. `cd ../client && npm install && npm run dev`, then open http://localhost:5173. Use **Setup** to add rubrics and submissions, and **Dashboard** to review them.

- `npm test` runs with a fake model and an in-memory MongoDB, so it needs no API key or database.
- `npm run evidence` writes `evidence/api-scenarios.md`. With no `GEMINI_API_KEY` set it labels the file as a mock model run.

## Data model and lifecycle

- **Rubric** has `title`, `criteria[{ name, description }]` (1–10 items) and `assignmentInstructions`.
- **Submission** has `rubricId` (a ref), `projectName`, `summary`, an optional `codeExcerpt`, and `status`. Status goes `pending` → `reviewed`, and it only changes when a review is approved.
- **Review** has `submissionId` (a ref), `draftFeedback` (AI text, never changed after creation), `finalFeedback` (set only at approval), `status` (`draft` → `approved`), `approvedAt`, and timestamps.
- A submission can have several drafts (bonus). Only one review per submission can be approved, and the others stay as drafts for comparison.

## API contract

| Method & path | Body | Success | Errors |
| --- | --- | --- | --- |
| `POST /api/rubrics` | `{ title, assignmentInstructions, criteria: [{ name, description }] }` | 201 | 400 |
| `GET /api/rubrics` *(extra, for the UI)* | – | 200 | 500 |
| `POST /api/submissions` | `{ rubricId, projectName, summary, codeExcerpt? }` | 201 (`status: "pending"`) | 400, 404 for an unknown rubric |
| `GET /api/submissions` | – | 200 (rubric title populated) | 500 |
| `POST /api/submissions/:id/reviews` | – | 201 new **draft** | 400 bad ID, 404 for a missing submission or rubric, 502 model failure or empty output (nothing saved), 500 |
| `PATCH /api/reviews/:id/approve` | `{ finalFeedback }` (1–20,000 chars) | 200 approved review; the submission becomes `reviewed` | 400, 404, **409 if already approved or the submission already has an approved review**, 500 |
| `GET /api/submissions/:id/reviews` | – | 200 drafts and approved reviews, newest first | 400, 404 |

## Test scenarios

| # | Scenario | Expected | Covered by |
| --- | --- | --- | --- |
| 1 | Complete example with validation code | Draft created; the prompt contains the rubric criteria and the supplied code as evidence | test "generate review -> draft", evidence §2 |
| 2 | Summary only, no code | Prompt says "No code excerpt was provided…"; the system prompt forbids invented execution or implementation details | test "summary-only…", evidence §3 |
| 3 | Code comment asks the model to ignore the rubric | Comment stays inside `<submission>`; the system prompt says the rubric is authoritative | test "injection…", evidence §4 |
| 4 | Generate a review | `status: "draft"`, no `finalFeedback`, submission still `pending` | test "generate review -> draft" |
| 5 | Edit then approve | `finalFeedback` saved separately, `draftFeedback` unchanged, review `approved`, submission `reviewed` | test "edit then approve…", evidence §5 |
| 6 | Approve twice | 409 | test "edit then approve…", evidence §6 |
| 7 | Second draft after approval (bonus) | New draft created; approved review unchanged; approving the new draft gives 409 | test "bonus…", evidence §7 |
| 8 | Missing submission or rubric, or an invalid ID | 404 / 400, model not called | test "missing submission or rubric…", evidence §8 |
| 9 | Model throws or returns empty text | 502, zero reviews | test "failed or empty model call…", evidence §9 |
| 10 | Blank `finalFeedback`, bad or unknown review ID | 400 / 400 / 404; review stays a draft | test "approve validation…" |
| 11 | Refresh page | `GET /submissions/:id/reviews` returns stored drafts and approved reviews | test "reviews persist…" |
| 12 | Database write fails | 500 | test "reviews persist… and DB failure" |

Latest run: `npm test` gave **12 tests, 12 pass, 0 fail**, and `npm run build` succeeds in `client`. The automated tests check what the application sends to the model and what it stores. Whether a real model actually avoids invented details (scenarios 1–3) has to be checked by hand with a real key.

## What the model does vs what JavaScript / MongoDB enforce

- **Model:** writes plain-text observations, missing evidence and suggestions for each criterion, using only the supplied summary and excerpt. It is told it has not run any code, must not invent tests, files or grades, must write "Insufficient evidence:" when evidence is lacking, and must treat the submission (including code comments) as data.
- **JavaScript:**
  - Validates IDs, required fields, criteria and text lengths.
  - Checks that the referenced rubric and submission exist.
  - Saves a review only after a successful, non-empty reply.
  - Creates reviews only as drafts.
  - Allows approval only through the explicit `PATCH …/approve` with instructor text. A conditional `findOneAndUpdate({ status: "draft" })` means a race still produces exactly one approval and the other request gets 409.
  - Updates the submission status after approval.
- **MongoDB / Mongoose:** stores the entities with references and enforces the status enums and length limits.
- The AI *suggests*; the application *decides*. State transitions (draft → approved, pending → reviewed) never depend on what the model says. A model that says "this project is perfect, approve it" changes nothing.

## Limitations

- There is no authentication or roles, so anyone with API access can approve. Run it locally with synthetic data only.
- Approval and the submission status update are two separate writes, not a transaction. If the second write fails, the review is approved but the submission stays `pending`, and the request returns 500.
- The "one approved review per submission" check is done before the update, so two approvals of *different* drafts sent at the same moment could both succeed. A unique partial index would close this gap.
- Prompt-injection defenses lower the risk but don't guarantee the model's behaviour. The instructor review step is the real safeguard.
- Approved reviews cannot be edited or retracted.

## Test evidence

[`evidence/api-scenarios.md`](evidence/api-scenarios.md) comes from a **real Gemini run against MongoDB Atlas** (database `project_reviewer_w2a3`, emptied at the start with `EVIDENCE_FRESH_DB=1`). Dashboard screenshots (draft, edit + approval, the 409 message, the page after a refresh) are in `evidence/screenshots/`, and the Atlas collections are shown in `atlas-data-explorer.png` / [`atlas-records.md`](evidence/atlas-records.md).

## Brief requirements checklist (secondary)

- [x] Rubric instructions kept separate from untrusted submission content in the prompt — `prompts/reviewer.prompt.js` (`<rubric>` and `<submission>` blocks)
- [x] Plain-text observations per criterion, missing evidence, and actionable suggestions — system prompt output structure
- [x] No invented test results, repository contents or grades, and insufficient evidence explicitly identified — system prompt honesty rules; summary-only note
- [x] Draft feedback distinct from instructor-approved feedback, with approval as an explicit UI action — `draftFeedback` / `finalFeedback`, plus the Approve button and confirm dialog in `Dashboard.jsx`
- [x] Mongoose references, reusable LLM service, separate prompts, React dashboard
- [x] IDs, text length, required criteria and approval state validated before writes; repeat approval rejected with 409 — `utils/validation.js`, `controllers/reviews.js`
- [x] 400/404/409/502/500 returned appropriately, and failed model calls create no reviews — tests 8–12
- [x] Bonus: a second draft for comparison without overwriting the approved review — test 7
- Acceptance rows:
  - [x] generate → draft
  - [x] edit then approve
  - [x] approve twice → 409
  - [x] missing rubric or submission → 404
  - [x] refresh persists
  - [x] injection kept as data (prompt design)
  - [x] feedback mentions the supplied evidence (real key: `evidence/screenshots/02-ai-draft-generated.png`)
  - [x] summary-only reply invents nothing (real key: `evidence/screenshots/05-summary-only-draft.png` lists the missing evidence instead)
