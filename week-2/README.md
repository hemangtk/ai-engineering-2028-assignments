# Week 2 — Integrating AI into MERN applications

| # | Folder | What it is | Server tests | Evidence |
| --- | --- | --- | --- | --- |
| 01 | [01-personalized-study-plan](01-personalized-study-plan/) | StudyPilot extension: AI plan **preview → confirm**, inclusive-UTC day budget, 409 on stale preview, idempotent confirm | 20 / 20 pass | [api-scenarios.md](01-personalized-study-plan/evidence/api-scenarios.md) |
| 02 | [02-ai-interview-preparation](02-ai-interview-preparation/) | Independent MERN app: profiles, question generation, answer evaluation with separate interviewer/evaluator prompts, rubric selector | 10 / 10 pass | [api-scenarios.md](02-ai-interview-preparation/evidence/api-scenarios.md) |
| 03 | [03-ai-project-reviewer](03-ai-project-reviewer/) | Independent MERN app: rubric-grounded AI draft reviews, explicit instructor approval, 409 on repeat approval, multiple drafts | 12 / 12 pass | [api-scenarios.md](03-ai-project-reviewer/evidence/api-scenarios.md) |

## Shared design

- Stack: Express 5, Mongoose 8, LangChain `ChatGoogle` (`@langchain/google`), React 19 + Vite 6 (the same versions as StudyPilot).
- `server/services/llm.service.js` is the reusable model layer.
  - The model is created lazily from `GEMINI_API_KEY` / `GEMINI_MODEL`.
  - `generateText(messages)` returns trimmed text. If the provider fails or the output is empty, it throws `AiServiceError`, which becomes HTTP 502.
  - `setLlm()` lets tests inject a fake model.
- `server/app.js` exports `createApp()`, and `index.js` connects to MongoDB and listens.
  - A central error handler maps responses: `HttpError` gives 400/404/409, `AiServiceError` gives 502, and anything else gives 500.
- Deterministic rules (validation, dates, state transitions, saving) are enforced in JavaScript/MongoDB *before or after* the model call, never by the prompt alone.

## Running

In each assignment, follow that folder's README:
- `server`: copy `.env.example` to `.env`, then run `npm install`, `npm run seed` and `npm run dev`.
- `client`: run `npm install` and `npm run dev`.

Other commands:
- `npm test` (in `server`) needs no key or database. It uses a fake model and mongodb-memory-server, which downloads a `mongod` binary on first run.
- `npm run evidence` (in `server`) regenerates `evidence/api-scenarios.md`.

The committed evidence files come from real-key runs (`gemini-3.5-flash-lite`) against **MongoDB Atlas** (M0 cluster `ai-assignments`, ap-south-1; one database per app: `studypilot_w2a1`, `interview_prep_w2a2`, `project_reviewer_w2a3`). Each assignment also has UI screenshots in `evidence/screenshots/` and a short demo video `evidence/demo.webm` from live local runs (in-memory MongoDB), plus `atlas-run-*` screenshots of the real server + client running on Atlas.

Atlas data: each assignment has `evidence/atlas-records.md` and `evidence/screenshots/atlas-data-explorer.png` — collections, document counts, indexes and sample documents queried live from Atlas with the Node driver and rendered as an Atlas Data Explorer–style page (not a screenshot of the Atlas web UI or the Compass GUI).

## MongoDB Atlas
The MongoDB-backed apps in this week ran on a MongoDB Atlas M0 cluster. For cluster setup, `MONGO_URI` values and **allowing a new IP address** (`atlas accessLists create <your-ip> --type ipAddress`) when you change network, see [Running the MongoDB apps on Atlas](../README.md#running-the-mongodb-apps-on-atlas).
