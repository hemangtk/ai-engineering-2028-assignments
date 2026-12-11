# AI services
- llm.service.js: lazy LangChain Gemini model, setLlm() for tests, generateText() -> trimmed text or AiServiceError (502).
- planner.service.js: builds planner messages and calls generateText. No database access.
- memory.service.js: in-memory chat history used by /api/ai/chat (Week 3 topic).
