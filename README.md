# AI Engineering 2028 — Assignments

Solutions to the [L&D AI Engineering 2028-A](https://github.com/mrinal1224/L-D-AI-Engineering-2028-A/tree/main/assignments) assignments. Each assignment is a self-contained folder with its own README, `.env.example`, tests (`npm test`) and evidence script (`npm run evidence`). Every README opens with the week's **Submission checklist**.

| Week | Topics | Assignments |
| --- | --- | --- |
| [Week 1](week-1/README.md) | Gemini SDK, LangChain, Tavily, custom tools, agents | 01 Customer Support · 02 Interview Evaluator · 03 Career Research · 04 University Helpdesk · 05 Expense Assistant · 06 Shopping Advisor |
| [Week 2](week-2/README.md) | Full-stack MERN + AI, dynamic prompts, MongoDB persistence | 01 Personalized Study Plan · 02 Interview Preparation · 03 Project Reviewer |
| [Week 3](week-3/README.md) | Conversation memory: stateless → Array → Map → MongoDB | 01 Memory-Enabled Tutor · 02 Multi-Chat UI · 03 Persistent History |

## Quick start (any assignment)
```bash
cd week-N/<assignment>        # or its server/ and client/ subfolders
cp .env.example .env          # add your own keys — never commit .env
npm install
npm test                      # offline tests with a fake model
npm start
npm run evidence              # writes sanitized request/response evidence to evidence/
```

## Running the MongoDB apps on Atlas
Week 2 (all three apps) and week-3/03 store data in MongoDB. The evidence in this repo was produced on a free **MongoDB Atlas M0** cluster (`ai-assignments`, AWS ap-south-1), one database per app. To run them on your own Atlas cluster:

```bash
brew install mongodb-atlas-cli          # one-time
atlas auth login                        # choose "UserAccount", log in in the browser
atlas clusters create ai-assignments --provider AWS --region AP_SOUTH_1 --tier M0
atlas clusters watch ai-assignments     # wait until "Cluster available"
atlas dbusers create readWriteAnyDatabase --username assignments-app --password '<strong-password>'
atlas accessLists create "$(curl -s https://checkip.amazonaws.com)" --type ipAddress   # allow your current IP
atlas clusters connectionStrings describe ai-assignments                               # prints mongodb+srv://...
```

Then set `MONGO_URI` in each app's `server/.env` (never commit it), adding the app's own database name to the path:

| App | `MONGO_URI` |
| --- | --- |
| week-2/01 | `mongodb+srv://<user>:<password>@<cluster-host>/studypilot_w2a1` |
| week-2/02 | `mongodb+srv://<user>:<password>@<cluster-host>/interview_prep_w2a2` |
| week-2/03 | `mongodb+srv://<user>:<password>@<cluster-host>/project_reviewer_w2a3` |
| week-3/03 | `mongodb+srv://<user>:<password>@<cluster-host>/code_tutor_w3a3` |

**Network access:** Atlas only accepts connections from IP addresses on the project's access list. If you change network (new Wi-Fi, mobile hotspot, different city) and the server fails with a connection/timeout error (`MongooseServerSelectionError`), allow your new IP:

```bash
atlas accessLists create "$(curl -s https://checkip.amazonaws.com)" --type ipAddress
atlas accessLists list                  # see which IPs are allowed
```

(or Atlas UI → Security → Network Access → Add IP Address). Without `MONGO_URI`, the evidence scripts fall back to an in-memory MongoDB.
