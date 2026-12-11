# Assignment 01 — Personalized Study Plan: API evidence

> **Real model run** (GEMINI_API_KEY set). Generated text differs between runs.
> Database: in-memory MongoDB (mongodb-memory-server).
> Generated: 2026-12-11T21:22:50.120Z

## 1. Seed the React goal (Hooks, Routing, Redux; today + 4; 1.5 h; Beginner)

**Seeded StudyGoal**
```json
{
  "_id": "6b1c69aaa19dcf4af24ce881",
  "subject": "React",
  "__v": 0,
  "createdAt": "2026-12-11T21:22:50.122Z",
  "deadline": "2026-12-15T00:00:00.000Z",
  "hoursPerDay": 1.5,
  "proficiency": "Beginner",
  "status": "active",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "updatedAt": "2026-12-11T21:22:50.122Z"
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
  "goalId": "6b1c69aaa19dcf4af24ce881"
}
```
**Response** `HTTP 200`
```json
{
  "goalId": "6b1c69aaa19dcf4af24ce881",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-11T21:22:50.122Z",
  "previewId": "4d64ced5-bd52-49c4-99e3-0ad93de74efc",
  "generatedPlan": "StudyPilot AI Study Plan: React (Beginner to Foundations)\nTotal Duration: 5 Days (7.5 Hours Total)\n\nDay 1: React Fundamentals & Introduction to Hooks\nLearning Objectives: Understand basic React component structure and learn the useState Hook.\nTime Allocation:\n- 45 min: Core concepts review (components, props, and introduction to useState).\n- 45 min: Practical exercise building a basic counter application using useState.\nPractical Exercise: Create a counter app with increment, decrement, and reset buttons using the useState Hook.\nRevision Activity: 10-minute flashcard review of component lifecycle basics and state declaration rules.\nTotal Day 1 Time: 1.5 hours\n\nDay 2: Advanced Hooks (useEffec… [3190 chars total]"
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
  "goalId": "6b1c69aaa19dcf4af24ce881"
}
```
**Response** `HTTP 200`
```json
{
  "goalId": "6b1c69aaa19dcf4af24ce881",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-11T21:22:50.122Z",
  "previewId": "ede935d5-05eb-4e6f-ae94-9ec62dc762a2",
  "generatedPlan": "StudyPilot AI Study Plan: React Mastery\n\nDay 1\nLearning Objectives: Understand foundational concepts of React Hooks (useState and useEffect).\nTime Allocation:\n- 45 min: Learn and experiment with useState and useEffect syntax and use cases.\n- 45 min: Practical Exercise - Build a simple counter and a data-fetching component.\nPractical Exercise: Create a React component that fetches a random joke from an API on button click and displays a loading state using useState and useEffect.\nRevision Activity: 10 min flashcard review of Hook rules (e.g., only call hooks at the top level).\n\nDay 2\nLearning Objectives: Master advanced/custom React Hooks (useContext and custom hooks).\nTime Allocation:\n- 45 m… [2607 chars total]"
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
  "goalId": "6b1c69aaa19dcf4af24ce881",
  "goalVersion": "2026-12-11T21:22:50.122Z",
  "generatedPlan": "StudyPilot AI Study Plan: React (Beginner to Foundations)\nTotal Duration: 5 Days (7.5 Hours Total)\n\nDay 1: React Fundamentals & Introduction to Hooks\nLearning Objectives: Understand basic React component structure and learn the useState Hook.\nTime Allocation:\n- 45 min: Core concepts review (components, props, and introduction to useState).\n- 45 min: Practical exercise building a basic counter application using useState.\nPractical Exercise: Create a counter app with increment, decrement, and reset buttons using the useState Hook.\nRevision Activity: 10-minute flashcard review of component lifecycle basics and state declaration rules.\nTotal Day 1 Time: 1.5 hours\n\nDay 2: Advanced Hooks (useEffec… [3224 chars total]",
  "previewId": "4d64ced5-bd52-49c4-99e3-0ad93de74efc"
}
```
**Response** `HTTP 201`
```json
{
  "goalId": "6b1c69aaa19dcf4af24ce881",
  "title": "AI Study Plan: React",
  "generatedPlan": "StudyPilot AI Study Plan: React (Beginner to Foundations)\nTotal Duration: 5 Days (7.5 Hours Total)\n\nDay 1: React Fundamentals & Introduction to Hooks\nLearning Objectives: Understand basic React component structure and learn the useState Hook.\nTime Allocation:\n- 45 min: Core concepts review (components, props, and introduction to useState).\n- 45 min: Practical exercise building a basic counter application using useState.\nPractical Exercise: Create a counter app with increment, decrement, and reset buttons using the useState Hook.\nRevision Activity: 10-minute flashcard review of component lifecycle basics and state declaration rules.\nTotal Day 1 Time: 1.5 hours\n\nDay 2: Advanced Hooks (useEffec… [3224 chars total]",
  "source": "ai",
  "previewId": "4d64ced5-bd52-49c4-99e3-0ad93de74efc",
  "tasks": [],
  "_id": "6b1c69afee2f2acc9b68b4d7",
  "createdAt": "2026-12-11T21:22:55.846Z",
  "updatedAt": "2026-12-11T21:22:55.846Z",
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
  "goalId": "6b1c69aaa19dcf4af24ce881",
  "goalVersion": "2026-12-11T21:22:50.122Z",
  "generatedPlan": "StudyPilot AI Study Plan: React (Beginner to Foundations)\nTotal Duration: 5 Days (7.5 Hours Total)\n\nDay 1: React Fundamentals & Introduction to Hooks\nLearning Objectives: Understand basic React component structure and learn the useState Hook.\nTime Allocation:\n- 45 min: Core concepts review (components, props, and introduction to useState).\n- 45 min: Practical exercise building a basic counter application using useState.\nPractical Exercise: Create a counter app with increment, decrement, and reset buttons using the useState Hook.\nRevision Activity: 10-minute flashcard review of component lifecycle basics and state declaration rules.\nTotal Day 1 Time: 1.5 hours\n\nDay 2: Advanced Hooks (useEffec… [3224 chars total]",
  "previewId": "4d64ced5-bd52-49c4-99e3-0ad93de74efc"
}
```
**Response** `HTTP 200`
```json
{
  "_id": "6b1c69afee2f2acc9b68b4d7",
  "goalId": "6b1c69aaa19dcf4af24ce881",
  "title": "AI Study Plan: React",
  "generatedPlan": "StudyPilot AI Study Plan: React (Beginner to Foundations)\nTotal Duration: 5 Days (7.5 Hours Total)\n\nDay 1: React Fundamentals & Introduction to Hooks\nLearning Objectives: Understand basic React component structure and learn the useState Hook.\nTime Allocation:\n- 45 min: Core concepts review (components, props, and introduction to useState).\n- 45 min: Practical exercise building a basic counter application using useState.\nPractical Exercise: Create a counter app with increment, decrement, and reset buttons using the useState Hook.\nRevision Activity: 10-minute flashcard review of component lifecycle basics and state declaration rules.\nTotal Day 1 Time: 1.5 hours\n\nDay 2: Advanced Hooks (useEffec… [3224 chars total]",
  "source": "ai",
  "previewId": "4d64ced5-bd52-49c4-99e3-0ad93de74efc",
  "tasks": [],
  "createdAt": "2026-12-11T21:22:55.846Z",
  "updatedAt": "2026-12-11T21:22:55.846Z",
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
  "goalId": "6b1c69aaa19dcf4af24ce881"
}
```
**Response** `HTTP 200`
```json
{
  "goalId": "6b1c69aaa19dcf4af24ce881",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-11T21:22:50.122Z",
  "previewId": "e4d52f1b-57a4-40be-ab5d-2c61e240063d",
  "generatedPlan": "StudyPilot AI Study Plan: React Mastery\n\nDay 1\nLearning Objectives: Understand React basics and core React Hooks (useState and useEffect).\nTime Allocation:\n- 15 min: Review what React Hooks are and why they are used.\n- 45 min: Study useState and useEffect with code examples.\n- 30 min: Practical exercise.\nPractical Exercise: Build a simple counter component that updates a state variable and logs messages to the console using useEffect on every render.\nRevision Activity: 10 min quiz on the rules of Hooks (only call Hooks at the top level).\nTotal Time: 1 hour 30 minutes\n\nDay 2\nLearning Objectives: Master advanced React Hooks (useContext and useRef).\nTime Allocation:\n- 15 min: Review Day 1 conce… [2800 chars total]"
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

**Request** `PATCH /api/goals/6b1c69aaa19dcf4af24ce881`
```json
{
  "hoursPerDay": 2
}
```
**Response** `HTTP 200`
```json
{
  "_id": "6b1c69aaa19dcf4af24ce881",
  "subject": "React",
  "__v": 0,
  "createdAt": "2026-12-11T21:22:50.122Z",
  "deadline": "2026-12-15T00:00:00.000Z",
  "hoursPerDay": 2,
  "proficiency": "Beginner",
  "status": "active",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "updatedAt": "2026-12-11T21:22:58.580Z"
}
```
_Model was not called._

**Request** `POST /api/plans/confirm`
```json
{
  "goalId": "6b1c69aaa19dcf4af24ce881",
  "goalVersion": "2026-12-11T21:22:50.122Z",
  "generatedPlan": "StudyPilot AI Study Plan: React Mastery\n\nDay 1\nLearning Objectives: Understand React basics and core React Hooks (useState and useEffect).\nTime Allocation:\n- 15 min: Review what React Hooks are and why they are used.\n- 45 min: Study useState and useEffect with code examples.\n- 30 min: Practical exercise.\nPractical Exercise: Build a simple counter component that updates a state variable and logs messages to the console using useEffect on every render.\nRevision Activity: 10 min quiz on the rules of Hooks (only call Hooks at the top level).\nTotal Time: 1 hour 30 minutes\n\nDay 2\nLearning Objectives: Master advanced React Hooks (useContext and useRef).\nTime Allocation:\n- 15 min: Review Day 1 conce… [2800 chars total]"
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
  "goalId": "6b1c69b2ee2f2acc9b68b4e1"
}
```
**Response** `HTTP 200`
```json
{
  "goalId": "6b1c69b2ee2f2acc9b68b4e1",
  "days": 1,
  "availableHours": 1,
  "goalVersion": "2026-12-11T21:22:58.590Z",
  "previewId": "961f569c-25bd-42fc-9894-18a5c9b9f7e8",
  "generatedPlan": "Day 1\n\nLearning Objectives:\n- Understand what a JavaScript closure is and how lexical scoping works.\n- Recognize basic use cases for closures (data privacy/state retention).\n\nTime Allocation:\n- 20 min: Core Concept Reading (Lexical scope, function execution context, and defining closures).\n- 20 min: Practical Exercise (Writing a basic counter function using closures).\n- 15 min: Self-Assessment & Revision (Reviewing code, explaining the closure concept in your own words).\n- 5 min: Wrap-up and summary.\n\nPractical Exercise:\n- Write a JavaScript function named createCounter that returns an inner function. Each time the inner function is invoked, it should increment and return a private count var… [1009 chars total]"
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
  "goalId": "6b1c69b4ee2f2acc9b68b4e4"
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
  "goalId": "6b1c69b4ee2f2acc9b68b4e6"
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
  "goalId": "6b1c69b2ee2f2acc9b68b4e1"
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
  "goalId": "6b1c69b2ee2f2acc9b68b4e1",
  "goalVersion": "2026-12-11T21:22:58.590Z",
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
    "_id": "6b1c69afee2f2acc9b68b4d7",
    "goalId": "6b1c69aaa19dcf4af24ce881",
    "title": "AI Study Plan: React",
    "generatedPlan": "StudyPilot AI Study Plan: React (Beginner to Foundations)\nTotal Duration: 5 Days (7.5 Hours Total)\n\nDay 1: React Fundamentals & Introduction to Hooks\nLearning Objectives: Understand basic React component structure and learn the useState Hook.\nTime Allocation:\n- 45 min: Core concepts review (components, props, and introduction to useState).\n- 45 min: Practical exercise building a basic counter application using useState.\nPractical Exercise: Create a counter app with increment, decrement, and reset buttons using the useState Hook.\nRevision Activity: 10-minute flashcard review of component lifecycle basics and state declaration rules.\nTotal Day 1 Time: 1.5 hours\n\nDay 2: Advanced Hooks (useEffec… [3224 chars total]",
    "source": "ai",
    "previewId": "4d64ced5-bd52-49c4-99e3-0ad93de74efc",
    "createdAt": "2026-12-11T21:22:55.846Z"
  }
]
```
