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
