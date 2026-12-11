# MongoDB Atlas cluster ai-assignments — queried live with the Node driver, 2026-12-12

> Live query of MongoDB Atlas (M0, ap-south-1), cluster `ai-assignments`, database `studypilot_w2a1`, at 2026-12-11T22:21:47.148Z (12 Dec 2026, 03:51 GMT+5:30).
> Connection: `mongodb+srv://<user>:<password>@ai-assignments.<id>.mongodb.net/studypilot_w2a1` (credentials redacted). Read with the official `mongodb` Node driver (`listCollections`, `countDocuments`, `indexes()`, `find().sort({_id:-1}).limit(3)`).
> This is a driver-rendered view of the Atlas data, not a screenshot of the Atlas web UI or the Compass GUI. All records are synthetic. Long strings are truncated to 220 characters.
> Server version: MongoDB 8.0.40-patch-1d3ae863dea.

| Collection | Documents | Indexes |
| --- | ---: | --- |
| `studygoals` | 4 | `_id_: {"_id":1}` |
| `studyplans` | 2 | `_id_: {"_id":1}`<br>`previewId_1: {"previewId":1} unique sparse` |

Total documents: **6**.

## `studygoals` — 4 documents

Newest 3 by `_id`:

```js
{
  "_id": "ObjectId('6b1c76d7d885b07e80fb9aaa')",
  "subject": "Far",
  "topics": [
    "x"
  ],
  "deadline": "ISODate('2027-01-10T00:00:00.000Z')",
  "hoursPerDay": 1,
  "proficiency": "Beginner",
  "status": "active",
  "createdAt": "ISODate('2026-12-11T22:19:03.938Z')",
  "updatedAt": "ISODate('2026-12-11T22:19:03.938Z')",
  "__v": 0
}
```

```js
{
  "_id": "ObjectId('6b1c76d7d885b07e80fb9aa8')",
  "subject": "Past",
  "topics": [
    "x"
  ],
  "deadline": "ISODate('2026-12-10T00:00:00.000Z')",
  "hoursPerDay": 1,
  "proficiency": "Beginner",
  "status": "active",
  "createdAt": "ISODate('2026-12-11T22:19:03.909Z')",
  "updatedAt": "ISODate('2026-12-11T22:19:03.909Z')",
  "__v": 0
}
```

```js
{
  "_id": "ObjectId('6b1c76cdd885b07e80fb9aa5')",
  "subject": "JavaScript",
  "topics": [
    "Closures"
  ],
  "deadline": "ISODate('2026-12-11T00:00:00.000Z')",
  "hoursPerDay": 1,
  "proficiency": "Beginner",
  "status": "active",
  "createdAt": "ISODate('2026-12-11T22:18:53.387Z')",
  "updatedAt": "ISODate('2026-12-11T22:18:53.387Z')",
  "__v": 0
}
```

## `studyplans` — 2 documents

Newest 2 by `_id`:

```js
{
  "_id": "ObjectId('6b1c7756a08565530bb2f37c')",
  "goalId": "ObjectId('6b1c76b20db26a01b413d234')",
  "title": "AI Study Plan: React",
  "generatedPlan": "StudyPilot AI Schedule: React Mastery (Beginner Level)\nTotal Duration: 5 Days (7.5 Hours Total / 1.5 Hours Per Day)\n\nDay 1: React Fundamentals & Introduction to Hooks (useState)\n- Learning Objectives: Understand componen… [3144 chars]",
  "source": "ai",
  "previewId": "d3e5ea83-9d05-4ac9-b8a6-347c66f81a3a",
  "tasks": [],
  "createdAt": "ISODate('2026-12-11T22:21:10.106Z')",
  "updatedAt": "ISODate('2026-12-11T22:21:10.106Z')",
  "__v": 0
}
```

```js
{
  "_id": "ObjectId('6b1c76c1d885b07e80fb9a9b')",
  "goalId": "ObjectId('6b1c76b20db26a01b413d234')",
  "title": "AI Study Plan: React",
  "generatedPlan": "StudyPilot AI Study Plan: React Mastery\n\nDay 1: Introduction to React Hooks (Foundations)\nLearning Objectives: Understand what hooks are, master useState for managing local component state, and learn useEffect for handli… [3952 chars]",
  "source": "ai",
  "previewId": "223c397d-d592-4c8b-b729-5c359c5abe0f",
  "tasks": [],
  "createdAt": "ISODate('2026-12-11T22:18:41.060Z')",
  "updatedAt": "ISODate('2026-12-11T22:18:41.060Z')",
  "__v": 0
}
```
