# Assignment 01 — Personalized Study Plan: API evidence

> **Real model run** (GEMINI_API_KEY set). Generated text differs between runs.
> Database: MongoDB Atlas (M0, ap-south-1) — cluster `ai-assignments`, database `studypilot_w2a1` (credentials redacted). Collections were emptied at the start of the run (EVIDENCE_FRESH_DB=1).
> Generated: 2026-12-11T22:18:26.256Z

## 1. Seed the React goal (Hooks, Routing, Redux; today + 4; 1.5 h; Beginner)

**Seeded StudyGoal**
```json
{
  "_id": "6b1c76b20db26a01b413d234",
  "subject": "React",
  "__v": 0,
  "createdAt": "2026-12-11T22:18:26.260Z",
  "deadline": "2026-12-15T00:00:00.000Z",
  "hoursPerDay": 1.5,
  "proficiency": "Beginner",
  "status": "active",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "updatedAt": "2026-12-11T22:18:26.260Z"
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
  "goalId": "6b1c76b20db26a01b413d234"
}
```
**Response** `HTTP 200`
```json
{
  "goalId": "6b1c76b20db26a01b413d234",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-11T22:18:26.260Z",
  "previewId": "223c397d-d592-4c8b-b729-5c359c5abe0f",
  "generatedPlan": "StudyPilot AI Study Plan: React Mastery\n\nDay 1: Introduction to React Hooks (Foundations)\nLearning Objectives: Understand what hooks are, master useState for managing local component state, and learn useEffect for handling side effects.\nTime Allocation:\n- 45 min: Core concept study (useState syntax, updating state, useEffect dependency arrays).\n- 45 min: Practical Exercise (Build a simple counter and timer component using useState and useEffect).\nPractical Exercise: Create a React component with a button that increments a counter, and a timer that logs to the console every second using useEffect.\nRevision Activity: 10-minute quick-fire self-assessment quiz on the rules of hooks (e.g., never … [3918 chars total]"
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
  "goalId": "6b1c76b20db26a01b413d234"
}
```
**Response** `HTTP 200`
```json
{
  "goalId": "6b1c76b20db26a01b413d234",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-11T22:18:26.260Z",
  "previewId": "4dca3865-e0e3-41dd-a31d-d084356a2a16",
  "generatedPlan": "StudyPlan: React (Beginner Level)\nTotal Duration: 5 Days (7.5 Hours Total)\n\nDay 1: Introduction to React Hooks (useState & useEffect)\n- Learning Objectives: Understand basic React concepts, learn how to manage state with useState, and handle side effects with useEffect.\n- Time Allocation:\n  - 45 min: Core concept study and reading documentation on useState and useEffect.\n  - 30 min: Practical exercise (Build a simple counter and data fetcher component).\n  - 15 min: Revision activity (Write a 3-sentence summary of when to use each hook).\n- Total Day Time: 1.5 hours\n\nDay 2: Advanced Hooks (useContext & useRef)\n- Learning Objectives: Learn how to manage global state without prop drilling using … [2535 chars total]"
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
  "goalId": "6b1c76b20db26a01b413d234",
  "goalVersion": "2026-12-11T22:18:26.260Z",
  "generatedPlan": "StudyPilot AI Study Plan: React Mastery\n\nDay 1: Introduction to React Hooks (Foundations)\nLearning Objectives: Understand what hooks are, master useState for managing local component state, and learn useEffect for handling side effects.\nTime Allocation:\n- 45 min: Core concept study (useState syntax, updating state, useEffect dependency arrays).\n- 45 min: Practical Exercise (Build a simple counter and timer component using useState and useEffect).\nPractical Exercise: Create a React component with a button that increments a counter, and a timer that logs to the console every second using useEffect.\nRevision Activity: 10-minute quick-fire self-assessment quiz on the rules of hooks (e.g., never … [3952 chars total]",
  "previewId": "223c397d-d592-4c8b-b729-5c359c5abe0f"
}
```
**Response** `HTTP 201`
```json
{
  "goalId": "6b1c76b20db26a01b413d234",
  "title": "AI Study Plan: React",
  "generatedPlan": "StudyPilot AI Study Plan: React Mastery\n\nDay 1: Introduction to React Hooks (Foundations)\nLearning Objectives: Understand what hooks are, master useState for managing local component state, and learn useEffect for handling side effects.\nTime Allocation:\n- 45 min: Core concept study (useState syntax, updating state, useEffect dependency arrays).\n- 45 min: Practical Exercise (Build a simple counter and timer component using useState and useEffect).\nPractical Exercise: Create a React component with a button that increments a counter, and a timer that logs to the console every second using useEffect.\nRevision Activity: 10-minute quick-fire self-assessment quiz on the rules of hooks (e.g., never … [3952 chars total]",
  "source": "ai",
  "previewId": "223c397d-d592-4c8b-b729-5c359c5abe0f",
  "tasks": [],
  "_id": "6b1c76c1d885b07e80fb9a9b",
  "createdAt": "2026-12-11T22:18:41.060Z",
  "updatedAt": "2026-12-11T22:18:41.060Z",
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
  "goalId": "6b1c76b20db26a01b413d234",
  "goalVersion": "2026-12-11T22:18:26.260Z",
  "generatedPlan": "StudyPilot AI Study Plan: React Mastery\n\nDay 1: Introduction to React Hooks (Foundations)\nLearning Objectives: Understand what hooks are, master useState for managing local component state, and learn useEffect for handling side effects.\nTime Allocation:\n- 45 min: Core concept study (useState syntax, updating state, useEffect dependency arrays).\n- 45 min: Practical Exercise (Build a simple counter and timer component using useState and useEffect).\nPractical Exercise: Create a React component with a button that increments a counter, and a timer that logs to the console every second using useEffect.\nRevision Activity: 10-minute quick-fire self-assessment quiz on the rules of hooks (e.g., never … [3952 chars total]",
  "previewId": "223c397d-d592-4c8b-b729-5c359c5abe0f"
}
```
**Response** `HTTP 200`
```json
{
  "_id": "6b1c76c1d885b07e80fb9a9b",
  "goalId": "6b1c76b20db26a01b413d234",
  "title": "AI Study Plan: React",
  "generatedPlan": "StudyPilot AI Study Plan: React Mastery\n\nDay 1: Introduction to React Hooks (Foundations)\nLearning Objectives: Understand what hooks are, master useState for managing local component state, and learn useEffect for handling side effects.\nTime Allocation:\n- 45 min: Core concept study (useState syntax, updating state, useEffect dependency arrays).\n- 45 min: Practical Exercise (Build a simple counter and timer component using useState and useEffect).\nPractical Exercise: Create a React component with a button that increments a counter, and a timer that logs to the console every second using useEffect.\nRevision Activity: 10-minute quick-fire self-assessment quiz on the rules of hooks (e.g., never … [3952 chars total]",
  "source": "ai",
  "previewId": "223c397d-d592-4c8b-b729-5c359c5abe0f",
  "tasks": [],
  "createdAt": "2026-12-11T22:18:41.060Z",
  "updatedAt": "2026-12-11T22:18:41.060Z",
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
  "goalId": "6b1c76b20db26a01b413d234"
}
```
**Response** `HTTP 200`
```json
{
  "goalId": "6b1c76b20db26a01b413d234",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-11T22:18:26.260Z",
  "previewId": "15d12001-6f37-483a-b8c7-d727bef7cd1f",
  "generatedPlan": "StudyPilot AI Plan: React Mastery\n\nDay 1: React Fundamentals & Introduction to Hooks\nLearning Objectives: Understand basic React component structure, state management, and introduce the useState Hook.\nTime Allocation:\n- 45 min: Core concepts review and reading about useState and component rendering.\n- 45 min: Practical exercise building a basic counter component.\nPractical Exercise: Create a counter component with increment, decrement, and reset buttons using useState.\nRevision Activity: 5-minute mental review of how state differs from regular variables in React.\nTotal Time: 1.5 hours\n\nDay 2: Advanced Hooks (useEffect)\nLearning Objectives: Learn side effects, data fetching, and lifecycle man… [2940 chars total]"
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

**Request** `PATCH /api/goals/6b1c76b20db26a01b413d234`
```json
{
  "hoursPerDay": 2
}
```
**Response** `HTTP 200`
```json
{
  "_id": "6b1c76b20db26a01b413d234",
  "subject": "React",
  "__v": 0,
  "createdAt": "2026-12-11T22:18:26.260Z",
  "deadline": "2026-12-15T00:00:00.000Z",
  "hoursPerDay": 2,
  "proficiency": "Beginner",
  "status": "active",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "updatedAt": "2026-12-11T22:18:53.321Z"
}
```
_Model was not called._

**Request** `POST /api/plans/confirm`
```json
{
  "goalId": "6b1c76b20db26a01b413d234",
  "goalVersion": "2026-12-11T22:18:26.260Z",
  "generatedPlan": "StudyPilot AI Plan: React Mastery\n\nDay 1: React Fundamentals & Introduction to Hooks\nLearning Objectives: Understand basic React component structure, state management, and introduce the useState Hook.\nTime Allocation:\n- 45 min: Core concepts review and reading about useState and component rendering.\n- 45 min: Practical exercise building a basic counter component.\nPractical Exercise: Create a counter component with increment, decrement, and reset buttons using useState.\nRevision Activity: 5-minute mental review of how state differs from regular variables in React.\nTotal Time: 1.5 hours\n\nDay 2: Advanced Hooks (useEffect)\nLearning Objectives: Learn side effects, data fetching, and lifecycle man… [2940 chars total]"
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
  "goalId": "6b1c76cdd885b07e80fb9aa5"
}
```
**Response** `HTTP 200`
```json
{
  "goalId": "6b1c76cdd885b07e80fb9aa5",
  "days": 1,
  "availableHours": 1,
  "goalVersion": "2026-12-11T22:18:53.387Z",
  "previewId": "f4259ac7-7f38-42d7-a1b7-b150bf7d798f",
  "generatedPlan": "Day 1\n\nLearning Objectives:\n- Understand what a closure is in JavaScript.\n- Learn how lexical scope works with functions.\n- Write a basic working example of a closure.\n\nTime Allocation:\n- 0 min - 20 min: Introduction to Lexical Scope and Closures (Core Concepts)\n- 20 min - 40 min: Practical Exercise (Writing and testing a basic closure)\n- 40 min - 50 min: Revision Activity (Reviewing code and explaining the concept aloud)\n- 50 min - 60 min: Self-Assessment (Answering quick conceptual questions)\n\nPractical Exercise:\nWrite a function called createCounter that uses a closure to maintain a private counter variable. It should return an inner function that increments and returns the counter each t… [1181 chars total]"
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
  "goalId": "6b1c76d7d885b07e80fb9aa8"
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
  "goalId": "6b1c76d7d885b07e80fb9aaa"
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
  "goalId": "6b1c76cdd885b07e80fb9aa5"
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
  "goalId": "6b1c76cdd885b07e80fb9aa5",
  "goalVersion": "2026-12-11T22:18:53.387Z",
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
    "_id": "6b1c76c1d885b07e80fb9a9b",
    "goalId": "6b1c76b20db26a01b413d234",
    "title": "AI Study Plan: React",
    "generatedPlan": "StudyPilot AI Study Plan: React Mastery\n\nDay 1: Introduction to React Hooks (Foundations)\nLearning Objectives: Understand what hooks are, master useState for managing local component state, and learn useEffect for handling side effects.\nTime Allocation:\n- 45 min: Core concept study (useState syntax, updating state, useEffect dependency arrays).\n- 45 min: Practical Exercise (Build a simple counter and timer component using useState and useEffect).\nPractical Exercise: Create a React component with a button that increments a counter, and a timer that logs to the console every second using useEffect.\nRevision Activity: 10-minute quick-fire self-assessment quiz on the rules of hooks (e.g., never … [3952 chars total]",
    "source": "ai",
    "previewId": "223c397d-d592-4c8b-b729-5c359c5abe0f",
    "createdAt": "2026-12-11T22:18:41.060Z"
  }
]
```
