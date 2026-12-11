import PracticeSet from "../models/PracticeSet.js";
import AnswerReview from "../models/AnswerReview.js";
import { generateQuestions, evaluateAnswer } from "../services/interview.service.js";
import { findProfileOr404 } from "./profiles.js";
import { requireObjectId, requireQuestionCount, requireText, optionalRubric } from "../utils/validation.js";

// POST /api/practice/generate { profileId, questionCount, rubric? }
export async function generatePractice(req, res) {
  const body = req.body ?? {};
  // 1. Deterministic validation first (400) - no model call on bad input.
  requireObjectId(body.profileId, "profile ID");
  const questionCount = requireQuestionCount(body.questionCount);
  const rubric = optionalRubric(body.rubric);
  // 2. Load the SAVED profile (404) - the client cannot inject role/topics.
  const profile = await findProfileOr404(body.profileId);
  // 3. Model call (502 on failure/empty) - nothing saved if it throws.
  const questionsText = await generateQuestions(profile, questionCount, rubric);
  // 4. Persist only the successful, non-empty result.
  const set = await PracticeSet.create({ profileId: profile._id, questionCount, rubric, questionsText });
  res.status(201).json(set);
}

// POST /api/practice/review { profileId, question, answer, rubric? }
export async function reviewAnswer(req, res) {
  const body = req.body ?? {};
  requireObjectId(body.profileId, "profile ID");
  const question = requireText(body.question, "question", 1000);
  const answer = requireText(body.answer, "answer", 5000);
  const rubric = optionalRubric(body.rubric);
  const profile = await findProfileOr404(body.profileId);
  const feedback = await evaluateAnswer(profile, question, answer, rubric);
  const review = await AnswerReview.create({ profileId: profile._id, question, answer, rubric, feedback });
  res.status(201).json(review);
}
