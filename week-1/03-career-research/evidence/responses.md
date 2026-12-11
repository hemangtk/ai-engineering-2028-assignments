# Evidence - 03 AI Career Research Assistant

- Generated: 2026-12-11T21:16:27.169Z
- Mode: ONLINE (real Gemini + Tavily)
- Model: gemini-3.5-flash-lite
- Endpoint: `POST /career/analyze`
- Requests run: 8 / 9; status matched expectation: 8


Secrets are redacted automatically. AI wording varies between runs; grade the facts, not the exact text.

## 1. Backend role, Node.js skills (India)

**Expected behaviour:** Backend-specific roadmap; tavily_search executed; real source URLs.

```bash
curl -s -X POST http://localhost:PORT/career/analyze -H "Content-Type: application/json" -d '{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}'
```

**HTTP 200** (expected 200) - 17964 ms

```json
{
  "response": "1. Current market requirements (from search)\n- Observed evidence from Indian job boards and tech listings for junior backend roles indicates that employers look for proficiency in server-side languages/frameworks (such as Node.js/Express, Python/Django/FastAPI, or Java/Spring Boot).\n- Observed evidence shows that RESTful API design, web services, and proper handling of HTTP concepts (status codes, headers, request validation) are standard baseline expectations.\n- Observed evidence highlights database management as a core requirement, spanning both NoSQL (MongoDB) and relational databases (PostgreSQL, MySQL), with emphasis on SQL depth and relational mapping.\n- Observed evidence specifies tools and practices like Git/GitHub version control, containerization basics (Docker), and basic deployment/cloud familiarity as important competitive advantages for freshers.\n\n2. Existing strengths\n- The student already has a functional foundation in JavaScript, Node.js, Express, and MongoDB, which directly maps to standard JavaScript/Node.js backend stacks mentioned in junior job descriptions.\n\n3. Skill gaps and priorities\n- SQL Databases (PostgreSQL / MySQL) — High priority: Most production environments and job descriptions require relational database literacy alongside NoSQL.\n- Authentication, Security, and Input Validation (JWT, bcrypt, express-validator) — High priority: Essential for building secure, production-ready REST APIs.\n- Git, GitHub, and Collaboration Workflow — Medium priority: Essential for showing code quality and teamwork capability to recruiters.\n- Containerization & Basic DevOps (Docker) — Low priority for an initial 4-week window, but valuable next steps for deployment readiness.\n\n4. Learning roadmap\n- Week 1: Advanced Express & Production-Ready API Design\n  - Focus: Modular code architecture, robust error handling middleware, request validation (e.g., using `express-validator` or `Zod`), and environment variable management (`dotenv`).\n- Week 2: Security & Authentication\n  - Focus: Implementing secure password hashing (`bcrypt`), JSON Web Tokens (JWT) for stateless authentication, role-based access control middleware, and rate limiting (`express-rate-limit`).\n- Week 3: Relational Databases & SQL Integration (PostgreSQL)\n  - Focus: Transitioning from MongoDB-only mindsets to relational databases. Learn core SQL (joins, indexing, constraints) and integrate PostgreSQL into a Node.js application using an ORM/query builder (e.g., Prisma or pg).\n- Week 4: Testing, Portfolio Polish, and Git Workflow\n  - Focus: Writing basic unit/integration tests for endpoints (using Jest and Supertest), structuring a clean README, managing branch workflows via Git/GitHub, and deploying a live MVP.\n\n5. Project recommendations\n- Project 1: Secure Task & Project Management REST API\n  - Build a backend API featuring JWT authentication, role-based permissions (Admin/Member), input validation, comprehensive error handling, and structured logging.\n- Project 2: E-Commerce Product & Order Service with Relational Database\n  - Build a backend utilizing PostgreSQL and Prisma/pg, handling complex relationships (Users, Products, Orders, OrderItems) with transactional safety for inventory updates.\n\n6. Sources\n- https://academy.kspl.tech/skills/backend-developer-java\n- https://www.hire22.ai/hr-trendz/backend-developer-job-description\n- https://www.jobleads.com/in/job/junior-backend-developer--india--eead52c39d90ae9ea4e13b0ab1abdb405\n- https://www.glassdoor.co.in/Job/india-1-year-experience-backend-software-developer-jobs-SRCH_IL.0,5_IN115_KO6,50.htm\n- https://www.nucamp.co/blog/the-junior-developer-hiring-crisis-in-2026-how-to-get-your-first-backend-job"
}
```

Tool executions logged by the server:

```text
[tool] -> tavily_search args={"query":"junior backend developer job requirements India 2026 skills"}
[tool] <- tavily_search status=success (1644 ms)
```

## 2. Frontend role, React skills

**Expected behaviour:** Frontend-specific roadmap.

```bash
curl -s -X POST http://localhost:PORT/career/analyze -H "Content-Type: application/json" -d '{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","JavaScript","React"],"experienceLevel":"Fresher","location":"India"}'
```

**HTTP 200** (expected 200) - 7894 ms

```json
{
  "response": "1. Current market requirements (from search)\n- Observed evidence from fresher job listings in India shows that JavaScript (ES6+), HTML5, and CSS3 form the foundational baseline for almost all entry-level frontend roles.\n- Observed evidence from job portals and industry reports indicates that React.js is the dominant framework requested for junior roles, specifically requiring knowledge of components, hooks (`useState`, `useEffect`), and props.\n- Observed evidence highlights API integration (fetching data using `fetch` or `async/await` from REST APIs) as a core competency evaluated in technical rounds.\n- Observed evidence shows that version control (Git and GitHub) and deployment platforms (Vercel, Netlify) are standard operational requirements.\n- Observed evidence demonstrates that secondary skills such as Tailwind CSS, TypeScript, Context API/Redux, and basic state management or UI component design are frequently cited as preferred or good-to-have additions on fresher resumes.\n\n2. Existing strengths\n- The student already possesses the core stack requested by the market: HTML, CSS, JavaScript, and React. This means they are past the absolute beginner syntax phase and can focus immediately on building production-ready habits, API integration, and portfolio polish.\n\n3. Skill gaps and priorities (Recommendations)\n- High: REST API integration & Asynchronous JavaScript (`fetch`, `async/await`, handling loading/error states) — Essential for dynamic React applications.\n- High: Git & GitHub workflows (Branching, clean README, repository management) — Required to prove project authorship to recruiters.\n- Medium: Tailwind CSS or modern styling framework — Speeds up UI layout development and matches modern job postings.\n- Medium: Deployment & basic performance optimization (Vercel/Netlify deployment, responsive design checks) — Needed to provide live clickable links on resumes.\n- Low: Advanced state management (Redux Toolkit / Context API) — Helpful, but foundational React hooks and prop management should be mastered first.\n\n4. Learning roadmap (4 weeks)\n- Week 1: Advanced JavaScript Refresher & DOM/Async Mastery\n  - Focus: ES6+ syntax (arrow functions, destructuring, array methods like `map`/`filter`), promises, `async/await`, and error handling.\n  - Action: Build a small vanilla JavaScript utility app that fetches data from a public API and renders it dynamically.\n- Week 2: Intermediate React & Component Architecture\n  - Focus: Deep dive into React Hooks (`useState`, `useEffect`), custom hooks, conditional rendering, and handling form inputs efficiently.\n  - Action: Refactor a previous React project or build a multi-page dashboard structure using React Router.\n- Week 3: API Integration, Styling, & Version Control\n  - Focus: Integrating real REST APIs into React, handling loading/error UI states cleanly, and styling with Tailwind CSS. Initialize Git repositories and practice clean commit messages.\n  - Action: Start building Portfolio Project 1 (Weather or E-commerce Product Catalog with live API fetch).\n- Week 4: Portfolio Polish, Testing, & Deployment\n  - Focus: Finalizing portfolio projects, writing professional README files for GitHub, and deploying apps to Vercel or Netlify.\n  - Action: Build Portfolio Project 2, deploy both projects, and ensure mobile responsiveness and clean browser DevTools debugging.\n\n5. Project recommendations (Recommendations)\n- Project 1: Dynamic Data Dashboard / E-Commerce Product Catalog\n  - Description: A React application that fetches products or metrics from a public REST API (e.g., FakeStore API or JSONPlaceholder), features search/filter capabilities, handles loading and error states gracefully, and is styled using Tailwind CSS.\n  - Value: Directly proves API integration, React state management, and modern styling proficiency.\n- Project 2: Interactive Task Tracker / Utility App with Local Storage & Persistence\n  - Description: A feature-rich React app with custom hooks, form validation, filter tabs (All, Active, Completed), and persistent data storage.\n  - Value: Demonstrates state management depth, clean component breakdown, and component reusability.\n\n6. Sources\n- https://resumepakad.me/blog/frontend-developer-skills-for-freshers\n- https://in.indeed.com/front-end-developer-fresher-jobs-in-India\n- https://www.placementindia.com/job-search/front-end-web-developer-fresher-jobs.htm\n- https://studojo.com/reports/frontend-developer-jobs-for-freshers-india-2026\n- https://www.glassdoor.co.in/Job/jobs.htm?sc.occupationParam=Junior+Frontend+Developer%28React.js%29-+Fresher&sc.locationSeoString=India&locId=115&locT=N"
}
```

Tool executions logged by the server:

```text
[tool] -> tavily_search args={"query":"frontend developer fresher jobs India skills requirements"}
[tool] <- tavily_search status=success (862 ms)
```

## 3. AI Engineer, no AI skills (empty array)

**Expected behaviour:** Beginner-friendly plan.

```bash
curl -s -X POST http://localhost:PORT/career/analyze -H "Content-Type: application/json" -d '{"targetRole":"AI Engineer","currentSkills":[],"experienceLevel":"Fresher","location":"India"}'
```

**HTTP 200** (expected 200) - 11916 ms

```json
{
  "response": "1. Current market requirements (from search)\n- Observed evidence from entry-level job listings and market guides in India shows that AI Engineer roles expect proficiency in Python programming as a baseline requirement.\n- Observed evidence highlights data preparation, data cleaning, and SQL as fundamental requirements for handling inputs to machine learning and AI workflows.\n- Observed evidence from recruitment data indicates that familiarity with core machine learning/deep learning libraries (such as TensorFlow or PyTorch) or Generative AI components (such as working with LLM model APIs and basic RAG pipeline concepts) is frequently requested.\n- Observed evidence underscores that companies looking for freshers specifically require proof of capability via working personal projects or internships.\n\n2. Existing strengths\n- As no prior skills were listed, you are starting from scratch as a beginner. Starting from scratch is common, but a 4-week timeline is extremely compressed for mastering AI engineering. This plan focuses on high-impact, practical application over deep theoretical mastery to build a baseline portfolio quickly.\n\n3. Skill gaps and priorities\n- High: Python Programming (Reason: The foundational language for all AI/ML tasks and API integrations).\n- High: Working with AI/LLM APIs & Prompt Fundamentals (Reason: Essential for building modern application-layer AI tools quickly as a beginner).\n- Medium: Basic SQL & Data Handling (Reason: Required for fetching and structuring data inputs for AI workflows).\n- Low: Advanced Neural Network Theory & Custom Model Training (Reason: Too complex to master within 4 weeks; focus on using pre-built models and APIs instead).\n\n4. Learning roadmap\n- Week 1: Python Basics & Environment Setup\n  - Learn Python fundamentals: variables, control flow, functions, dictionaries, and lists.\n  - Learn how to use Git/GitHub for version control and manage virtual environments.\n  - Practice writing small scripts that parse text and JSON files.\n- Week 2: Working with APIs & Generative AI Basics\n  - Learn how to interact with external APIs using Python (`requests` library).\n  - Integrate a major LLM API (such as OpenAI or Google Gemini) into a simple script.\n  - Understand prompt engineering principles, system prompts, and structuring model outputs.\n- Week 3: Data Handling & Basic Retrieval-Augmented Generation (RAG)\n  - Learn basic SQL queries (SELECT, WHERE, JOIN) to retrieve tabular data.\n  - Understand the concept of vector embeddings and local vector stores (e.g., ChromaDB).\n  - Build a mini script that feeds external text documents alongside a query to an LLM API (Basic RAG).\n- Week 4: Capstone Integration & Deployment Preparation\n  - Combine your Python, API, and RAG knowledge into a cohesive portfolio application.\n  - Package the project with a clean README, clear instructions, and push it to GitHub.\n  - Prepare a short documentation or demo video showcasing how the tool works.\n\n5. Project recommendations\n- Project 1: AI-Powered FAQ and Document Assistant (RAG Application) - Build a Python script that reads a local text file or PDF, indexes it using a lightweight vector store, and allows users to query it via an LLM API to get answers sourced directly from the document.\n- Project 2: Automated Data Summarizer & API Tool - Create a Python application that fetches data via a public API, processes the JSON response, uses an LLM to generate insights/summaries, and outputs a clean markdown or CSV report.\n\n6. Sources\n- https://wininlifeacademy.com/ai-jobs-for-freshers-in-india\n- https://www.glassdoor.co.in/Job/india-ai-engineer-for-fresher-jobs-SRCH_IL.0,5_IN115_KO6,29.htm\n- https://www.glassdoor.co.in/Job/india-ai-engineer-fresher-jobs-jobs-SRCH_IL.0,5_IN115_KO6,30.htm\n- https://www.glassdoor.com/Job/fresher-ai-engineer-jobs-SRCH_IN115_KO0,19.htm\n- https://www.scaler.com/topics/is-ai-engineering-good-career-india"
}
```

Tool executions logged by the server:

```text
[tool] -> tavily_search args={"query":"AI engineer fresher jobs India skills requirements 2026"}
[tool] <- tavily_search status=success (1365 ms)
```

## 4. Different location (Berlin)

**Expected behaviour:** Location-relevant research (searches mention Berlin/Germany).

```bash
curl -s -X POST http://localhost:PORT/career/analyze -H "Content-Type: application/json" -d '{"targetRole":"Backend Developer","currentSkills":["Java","Spring Boot"],"experienceLevel":"Junior","location":"Berlin, Germany"}'
```

**HTTP 200** (expected 200) - 13235 ms

```json
{
  "response": "1. Current market requirements (from search)\n- Observed evidence from Berlin job postings and market guides indicates that Java and Spring Boot remain strong enterprise and mid-market backend stack elements (StepStone, djiiga.com).\n- Observed evidence shows persistent demand for database management, specifically SQL/NoSQL databases like PostgreSQL or MySQL alongside caching/key-value stores like Redis (Indeed, djiiga.com, jobrise.io).\n- Observed evidence highlights containerization, version control, and developer tooling (Docker, Git, CI/CD pipelines) as core supplementary requirements for backend roles (Indeed, jobrise.io, djiiga.com).\n- Observed evidence emphasizes API design (RESTful architecture) and testing methodologies (JUnit, integration testing) as expected competencies for production readiness (jobrise.io, djiiga.com).\n\n2. Existing strengths\n- The student already possesses foundational knowledge in Java and Spring Boot, which directly maps to enterprise and mid-market backend requirements in the Berlin region.\n\n3. Skill gaps and priorities\n- High: Relational Databases & SQL (PostgreSQL/MySQL) – essential for handling data modeling and persistence within Spring Boot applications.\n- High: Testing & Quality Assurance (JUnit, Mockito, Integration Tests) – crucial for validating Spring Boot components and production code reliability.\n- Medium: Containerization & Version Control (Docker, Git workflows) – required for packaging applications and deployment readiness.\n- Low: Cloud Basics (AWS core concepts or Docker deployment) – helpful context for modern Berlin tech stacks, though secondary for an initial 4-week sprint.\n\n4. Learning roadmap\n- Week 1: Advanced Spring Boot & REST APIs. Focus on dependency injection, exception handling, DTO mapping, and building clean RESTful controllers.\n- Week 2: Database Integration (Spring Data JPA & PostgreSQL). Learn schema design, entities, repositories, query optimization, and handling database relationships.\n- Week 3: Testing in Spring Boot. Master unit testing and mocking with JUnit 5 and Mockito, plus writing basic integration tests.\n- Week 4: Containerization & Portfolio Wrap-up. Learn Docker fundamentals (Dockerfile, docker-compose) to containerize the Spring Boot application and prepare deployment documentation.\n\n5. Project recommendations\n- Project 1: Inventory & Order Management REST API. A robust Spring Boot application backed by PostgreSQL, managing entities, relational mapping, and validation with comprehensive unit tests.\n- Project 2: Containerized Task Tracker with Docker. Take a Spring Boot service, containerize it alongside a PostgreSQL instance using Docker Compose, and document API endpoints cleanly using OpenAPI/Swagger.\n\n6. Sources\n- https://de.indeed.com/q-junior-backend-developer-l-berlin-jobs.html\n- https://www.stepstone.de/jobs/junior-backend-developer/in-berlin\n- https://jobrise.io/en/blog/backend-developer-jobs-berlin-2026-application-guide\n- https://www.djiiga.com/berufe/backend-developer\n- https://www.stepstone.de/jobs/backend-developer/in-berlin"
}
```

Tool executions logged by the server:

```text
[tool] -> tavily_search args={"query":"junior backend developer job requirements Berlin 2026 skills"}
[tool] <- tavily_search status=success (1653 ms)
```

## 5. Bonus: weeksAvailable = 8

**Expected behaviour:** Roadmap adapted to 8 weeks.

```bash
curl -s -X POST http://localhost:PORT/career/analyze -H "Content-Type: application/json" -d '{"targetRole":"Full Stack Developer","currentSkills":["JavaScript","React","Node.js"],"experienceLevel":"Fresher","location":"Bengaluru, India","weeksAvailable":8}'
```

**HTTP 200** (expected 200) - 12212 ms

```json
{
  "response": "1. Current market requirements (from search)\n- Observed evidence from entry-level and fresher full-stack job listings in Bengaluru indicates demand for core web technologies, specifically JavaScript frameworks like React.js and backend runtime environments like Node.js (Source: Internshala).\n- Observed evidence shows that backend requirements frequently span relational and non-relational databases such as PostgreSQL, MySQL, or MongoDB (Source: Internshala).\n- Observed evidence highlights the necessity of developer tooling and engineering hygiene, specifically version control with Git/GitHub, REST API design, and asynchronous programming principles (Sources: Indeed, Cybotrix, DevsUnite).\n- Observed evidence notes that additional exposure to cloud basics, containerization (such as Docker), or architectural patterns (like microservices or basic MVC/REST structuring) serves as a distinct advantage for fresher candidates (Sources: Indeed, Cybotrix).\n\n2. Existing strengths\n- The student possesses JavaScript, React, and Node.js. \n- This maps directly to the foundational frontend and backend technology stack required by many entry-level MERN/JavaScript full-stack positions in Bengaluru.\n\n3. Skill gaps and priorities (Recommendations)\n- High: Database integration (MongoDB / PostgreSQL) – Required to build persistent, functional backends connected to React and Node.js.\n- High: Version control & collaboration (Git and GitHub) – Essential for code management, portfolio building, and meeting standard software development workflow criteria.\n- Medium: REST API design and error handling – Crucial for bridging the React frontend and Node.js backend effectively.\n- Low: Basic containerization (Docker basics) / Deployment platforms – Nice-to-have advantage mentioned in market roles to stand out as a fresher.\n\n4. Learning roadmap (8-week plan)\n- Week 1: Git, GitHub & Advanced JavaScript (ES6+ features, async/await, closures, promises) essential for Node and React.\n- Week 2: Node.js & Express.js fundamentals (routing, middleware, request/response cycle, structuring an application).\n- Week 3: Database integration (MongoDB with Mongoose or PostgreSQL with basic SQL queries) connected to Express.\n- Week 4: RESTful API design, authentication basics (JWT/Sessions), and connecting Node/Express backend to Postman for testing.\n- Week 5: React core deep-dive (Hooks: useState, useEffect, custom hooks, handling component state and props cleanly).\n- Week 6: Integrating React with the Node backend (fetching data via Axios/Fetch, handling loading states, routing with React Router).\n- Week 7: Project development phase (Building out a full-stack CRUD application, implementing error handling and validation).\n- Week 8: Polish, deployment (Render/Vercel), writing a clean README, and Git repository optimization.\n\n5. Project recommendations (Recommendations)\n- Project 1: Full-Stack Task/Project Management Board (MERN stack) – Features user registration, protected routes, task CRUD operations, and a responsive React UI talking to an Express/MongoDB backend.\n- Project 2: E-commerce Product Catalog with Search & Filtering – Features a dynamic frontend with client-side filters, a Node/Express backend handling database queries, and structured REST endpoints.\n\n6. Sources\n- https://internshala.com/jobs/full-stack-developer-fresher-jobs-in-bangalore\n- https://in.indeed.com/q-full-stack-developer-fresher,-java,-fresher-l-bengaluru,-karnataka-jobs.html\n- https://cybotrix.com/jobs/full-stack-developer-jobs-in-bangalore.html\n- https://devsunite.com/jobs/apna-advantage-full-stack-engineer-bengaluru-dec2026-17717d"
}
```

Tool executions logged by the server:

```text
[tool] -> tavily_search args={"query":"full stack developer fresher jobs Bengaluru skills requirements"}
[tool] <- tavily_search status=success (968 ms)
```

## 6. Missing target role

**Expected behaviour:** HTTP 400 before any agent call.

```bash
curl -s -X POST http://localhost:PORT/career/analyze -H "Content-Type: application/json" -d '{"currentSkills":["JavaScript"],"experienceLevel":"Fresher","location":"India"}'
```

**HTTP 400** (expected 400) - 1 ms

```json
{
  "error": "Invalid request",
  "details": [
    "targetRole is required and must be a string"
  ]
}
```

Tool executions logged by the server:

```text
(no tool executed)
```

## 7. currentSkills not an array

**Expected behaviour:** HTTP 400.

```bash
curl -s -X POST http://localhost:PORT/career/analyze -H "Content-Type: application/json" -d '{"targetRole":"Backend Developer","currentSkills":"Node.js","experienceLevel":"Fresher","location":"India"}'
```

**HTTP 400** (expected 400) - 3 ms

```json
{
  "error": "Invalid request",
  "details": [
    "currentSkills is required and must be an array of strings (it may be empty)"
  ]
}
```

Tool executions logged by the server:

```text
(no tool executed)
```

## 8. Invalid weeksAvailable

**Expected behaviour:** HTTP 400.

```bash
curl -s -X POST http://localhost:PORT/career/analyze -H "Content-Type: application/json" -d '{"targetRole":"Backend Developer","currentSkills":[],"experienceLevel":"Fresher","location":"India","weeksAvailable":0}'
```

**HTTP 400** (expected 400) - 1 ms

```json
{
  "error": "Invalid request",
  "details": [
    "weeksAvailable must be an integer between 1 and 52"
  ]
}
```

Tool executions logged by the server:

```text
(no tool executed)
```

## 9. Simulated upstream failure (offline stub)

**Expected behaviour:** HTTP 502.

```bash
curl -s -X POST http://localhost:PORT/career/analyze -H "Content-Type: application/json" -d '{"targetRole":"Backend Developer","currentSkills":[],"experienceLevel":"Fresher","location":"India"}'
```

_Not run in this mode (needs real API keys). Expected HTTP 502._
