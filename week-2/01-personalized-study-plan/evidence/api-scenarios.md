# Assignment 01 — Personalized Study Plan: API evidence

> **Mock model run (no GEMINI_API_KEY)** — model replies come from a fake model. Re-run `npm run evidence` with a real key to replace this file.
> Database: in-memory MongoDB (mongodb-memory-server).
> Generated: 2026-12-11T17:10:14.351Z

## 1. Seed the React goal (Hooks, Routing, Redux; today + 4; 1.5 h; Beginner)

**Seeded StudyGoal**
```json
{
  "_id": "6b1c2e76d16a01395cc747a5",
  "subject": "React",
  "__v": 0,
  "createdAt": "2026-12-11T17:10:14.353Z",
  "deadline": "2026-12-15T00:00:00.000Z",
  "hoursPerDay": 1.5,
  "proficiency": "Beginner",
  "status": "active",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "updatedAt": "2026-12-11T17:10:14.353Z"
}
```

| Collection | Documents |
| --- | ---: |
| StudyGoal | 1 |
| StudyPlan | 0 |

## 2. Preview -> 5 days, 7.5 hours, no StudyPlan written

**Request** `POST /api/plans/preview`
```json
{
  "goalId": "6b1c2e76d16a01395cc747a5"
}
```
**Response** `HTTP 200`
```json
{
  "goalId": "6b1c2e76d16a01395cc747a5",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-11T17:10:14.353Z",
  "previewId": "bc7624f2-f25b-4cdc-a305-201dac2e181f",
  "generatedPlan": "Day 1: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 2: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 3: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 4: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 5: [mock] 45 min topic study, 30 min practice, 15 min revision"
}
```
**Model input trace** (roles, sizes, preview of non-system messages):
```json
{
  "call": 1,
  "messages": [
    {
      "role": "system",
      "chars": 1005,
      "preview": "(system prompt)"
    },
    {
      "role": "user",
      "chars": 530,
      "preview": "\nCreate a personalized study plan for this student.\n\n<goal_data>\nSubject: React\nTopics: Hooks, Routing, Redux\nCurrent proficiency: Beginner\nDeadline (inclusive, UTC date): 2026-12-15\nNumber of study days (today and the deadline included): 5\nHours per day: 1.5\nTotal available hours: 7.5\n</goal_data>\n"
    }
  ]
}
```

| Collection | Documents |
| --- | ---: |
| StudyGoal | 1 |
| StudyPlan | 0 |

## 3. Regenerate (second preview) -> still no StudyPlan

**Request** `POST /api/plans/preview`
```json
{
  "goalId": "6b1c2e76d16a01395cc747a5"
}
```
**Response** `HTTP 200`
```json
{
  "goalId": "6b1c2e76d16a01395cc747a5",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-11T17:10:14.353Z",
  "previewId": "a1962d3c-8525-4991-953a-2bb11ebe2b0a",
  "generatedPlan": "Day 1: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 2: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 3: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 4: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 5: [mock] 45 min topic study, 30 min practice, 15 min revision"
}
```
**Model input trace** (roles, sizes, preview of non-system messages):
```json
{
  "call": 1,
  "messages": [
    {
      "role": "system",
      "chars": 1005,
      "preview": "(system prompt)"
    },
    {
      "role": "user",
      "chars": 530,
      "preview": "\nCreate a personalized study plan for this student.\n\n<goal_data>\nSubject: React\nTopics: Hooks, Routing, Redux\nCurrent proficiency: Beginner\nDeadline (inclusive, UTC date): 2026-12-15\nNumber of study days (today and the deadline included): 5\nHours per day: 1.5\nTotal available hours: 7.5\n</goal_data>\n"
    }
  ]
}
```

| Collection | Documents |
| --- | ---: |
| StudyGoal | 1 |
| StudyPlan | 0 |

## 4. Confirm the (edited) preview -> 201, one saved plan, no model call

**Request** `POST /api/plans/confirm`
```json
{
  "goalId": "6b1c2e76d16a01395cc747a5",
  "goalVersion": "2026-12-11T17:10:14.353Z",
  "generatedPlan": "Day 1: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 2: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 3: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 4: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 5: [mock] 45 min topic study, 30 min practice, 15 min revision\n(student note: shorter Redux day)",
  "previewId": "bc7624f2-f25b-4cdc-a305-201dac2e181f"
}
```
**Response** `HTTP 201`
```json
{
  "goalId": "6b1c2e76d16a01395cc747a5",
  "title": "AI Study Plan: React",
  "generatedPlan": "Day 1: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 2: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 3: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 4: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 5: [mock] 45 min topic study, 30 min practice, 15 min revision\n(student note: shorter Redux day)",
  "source": "ai",
  "previewId": "bc7624f2-f25b-4cdc-a305-201dac2e181f",
  "tasks": [],
  "_id": "6b1c2e76c07eac4dc413a565",
  "createdAt": "2026-12-11T17:10:14.379Z",
  "updatedAt": "2026-12-11T17:10:14.379Z",
  "__v": 0
}
```
_Model was not called._

| Collection | Documents |
| --- | ---: |
| StudyGoal | 1 |
| StudyPlan | 1 |

## 5. Bonus: same previewId confirmed again -> 200, no duplicate

**Request** `POST /api/plans/confirm`
```json
{
  "goalId": "6b1c2e76d16a01395cc747a5",
  "goalVersion": "2026-12-11T17:10:14.353Z",
  "generatedPlan": "Day 1: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 2: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 3: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 4: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 5: [mock] 45 min topic study, 30 min practice, 15 min revision\n(student note: shorter Redux day)",
  "previewId": "bc7624f2-f25b-4cdc-a305-201dac2e181f"
}
```
**Response** `HTTP 200`
```json
{
  "_id": "6b1c2e76c07eac4dc413a565",
  "goalId": "6b1c2e76d16a01395cc747a5",
  "title": "AI Study Plan: React",
  "generatedPlan": "Day 1: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 2: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 3: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 4: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 5: [mock] 45 min topic study, 30 min practice, 15 min revision\n(student note: shorter Redux day)",
  "source": "ai",
  "previewId": "bc7624f2-f25b-4cdc-a305-201dac2e181f",
  "tasks": [],
  "createdAt": "2026-12-11T17:10:14.379Z",
  "updatedAt": "2026-12-11T17:10:14.379Z",
  "__v": 0
}
```
_Model was not called._

| Collection | Documents |
| --- | ---: |
| StudyGoal | 1 |
| StudyPlan | 1 |

## 6. Goal edited after preview -> 409

**Request** `POST /api/plans/preview`
```json
{
  "goalId": "6b1c2e76d16a01395cc747a5"
}
```
**Response** `HTTP 200`
```json
{
  "goalId": "6b1c2e76d16a01395cc747a5",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-11T17:10:14.353Z",
  "previewId": "2c53e527-2bca-41a8-b0b4-8372fafb9b7e",
  "generatedPlan": "Day 1: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 2: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 3: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 4: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 5: [mock] 45 min topic study, 30 min practice, 15 min revision"
}
```
**Model input trace** (roles, sizes, preview of non-system messages):
```json
{
  "call": 1,
  "messages": [
    {
      "role": "system",
      "chars": 1005,
      "preview": "(system prompt)"
    },
    {
      "role": "user",
      "chars": 530,
      "preview": "\nCreate a personalized study plan for this student.\n\n<goal_data>\nSubject: React\nTopics: Hooks, Routing, Redux\nCurrent proficiency: Beginner\nDeadline (inclusive, UTC date): 2026-12-15\nNumber of study days (today and the deadline included): 5\nHours per day: 1.5\nTotal available hours: 7.5\n</goal_data>\n"
    }
  ]
}
```

**Request** `PATCH /api/goals/6b1c2e76d16a01395cc747a5`
```json
{
  "hoursPerDay": 2
}
```
**Response** `HTTP 200`
```json
{
  "_id": "6b1c2e76d16a01395cc747a5",
  "subject": "React",
  "__v": 0,
  "createdAt": "2026-12-11T17:10:14.353Z",
  "deadline": "2026-12-15T00:00:00.000Z",
  "hoursPerDay": 2,
  "proficiency": "Beginner",
  "status": "active",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "updatedAt": "2026-12-11T17:10:14.390Z"
}
```
_Model was not called._

**Request** `POST /api/plans/confirm`
```json
{
  "goalId": "6b1c2e76d16a01395cc747a5",
  "goalVersion": "2026-12-11T17:10:14.353Z",
  "generatedPlan": "Day 1: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 2: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 3: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 4: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 5: [mock] 45 min topic study, 30 min practice, 15 min revision"
}
```
**Response** `HTTP 409`
```json
{
  "error": "The goal changed after this preview. Generate a new preview."
}
```
_Model was not called._

## 7. Deadline today -> one-day plan

**Request** `POST /api/plans/preview`
```json
{
  "goalId": "6b1c2e76c07eac4dc413a56f"
}
```
**Response** `HTTP 200`
```json
{
  "goalId": "6b1c2e76c07eac4dc413a56f",
  "days": 1,
  "availableHours": 1,
  "goalVersion": "2026-12-11T17:10:14.392Z",
  "previewId": "2aa97abf-95b7-41f3-a096-8da9aa2108b5",
  "generatedPlan": "Day 1: [mock] 45 min topic study, 30 min practice, 15 min revision"
}
```
**Model input trace** (roles, sizes, preview of non-system messages):
```json
{
  "call": 1,
  "messages": [
    {
      "role": "system",
      "chars": 1005,
      "preview": "(system prompt)"
    },
    {
      "role": "user",
      "chars": 514,
      "preview": "\nCreate a personalized study plan for this student.\n\n<goal_data>\nSubject: JavaScript\nTopics: Closures\nCurrent proficiency: Beginner\nDeadline (inclusive, UTC date): 2026-12-11\nNumber of study days (today and the deadline included): 1\nHours per day: 1\nTotal available hours: 1\n</goal_data>\n\nGenerate a "
    }
  ]
}
```

## 8. Past deadline / over 30 days -> 400, model not called

**Request** `POST /api/plans/preview`
```json
{
  "goalId": "6b1c2e76c07eac4dc413a572"
}
```
**Response** `HTTP 400`
```json
{
  "error": "Study goal deadline has already passed"
}
```
_Model was not called._

**Request** `POST /api/plans/preview`
```json
{
  "goalId": "6b1c2e76c07eac4dc413a574"
}
```
**Response** `HTTP 400`
```json
{
  "error": "AI plans currently support up to 30 days"
}
```
_Model was not called._

## 9. Invalid ID / unknown ID -> 400 / 404

**Request** `POST /api/plans/preview`
```json
{
  "goalId": "not-an-id"
}
```
**Response** `HTTP 400`
```json
{
  "error": "A valid goal ID is required"
}
```
_Model was not called._

**Request** `POST /api/plans/preview`
```json
{
  "goalId": "64b7f0c2a1b2c3d4e5f60718"
}
```
**Response** `HTTP 404`
```json
{
  "error": "Study goal not found"
}
```
_Model was not called._

## 10. Provider failure (simulated) -> 502, no plan saved; blank confirm -> 400

**Request** `POST /api/plans/preview`
```json
{
  "goalId": "6b1c2e76c07eac4dc413a56f"
}
```
**Response** `HTTP 502`
```json
{
  "error": "AI service failed"
}
```
**Model input trace** (roles, sizes, preview of non-system messages):
```json
{
  "call": 1,
  "messages": [
    {
      "role": "system",
      "chars": 1005,
      "preview": "(system prompt)"
    },
    {
      "role": "user",
      "chars": 514,
      "preview": "\nCreate a personalized study plan for this student.\n\n<goal_data>\nSubject: JavaScript\nTopics: Closures\nCurrent proficiency: Beginner\nDeadline (inclusive, UTC date): 2026-12-11\nNumber of study days (today and the deadline included): 1\nHours per day: 1\nTotal available hours: 1\n</goal_data>\n\nGenerate a "
    }
  ]
}
```

**Request** `POST /api/plans/confirm`
```json
{
  "goalId": "6b1c2e76c07eac4dc413a56f",
  "goalVersion": "2026-12-11T17:10:14.392Z",
  "generatedPlan": "   "
}
```
**Response** `HTTP 400`
```json
{
  "error": "Plan text must not be blank"
}
```
_Model was not called._

| Collection | Documents |
| --- | ---: |
| StudyGoal | 4 |
| StudyPlan | 1 |

**Saved StudyPlan documents (lean)**
```json
[
  {
    "_id": "6b1c2e76c07eac4dc413a565",
    "goalId": "6b1c2e76d16a01395cc747a5",
    "title": "AI Study Plan: React",
    "generatedPlan": "Day 1: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 2: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 3: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 4: [mock] 45 min topic study, 30 min practice, 15 min revision\nDay 5: [mock] 45 min topic study, 30 min practice, 15 min revision\n(student note: shorter Redux day)",
    "source": "ai",
    "previewId": "bc7624f2-f25b-4cdc-a305-201dac2e181f",
    "createdAt": "2026-12-11T17:10:14.379Z"
  }
]
```
