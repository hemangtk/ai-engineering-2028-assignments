import Rubric from "../models/Rubric.js";
import Submission from "../models/Submission.js";
import Review from "../models/Review.js";
import { generateDraftReview } from "../services/reviewer.service.js";
import { HttpError } from "../utils/errors.js";
import { requireObjectId, requireText, optionalText } from "../utils/validation.js";

export async function createSubmission(req, res) {
  const body = req.body ?? {};
  const rubricId = requireObjectId(body.rubricId, "rubric ID");
  const data = {
    rubricId,
    projectName: requireText(body.projectName, "projectName", 200),
    summary: requireText(body.summary, "summary", 5000),
    codeExcerpt: optionalText(body.codeExcerpt, "codeExcerpt", 10000),
  };
  if (!(await Rubric.exists({ _id: rubricId }))) throw new HttpError(404, "Rubric not found");
  res.status(201).json(await Submission.create(data)); // status defaults to "pending"
}

export async function listSubmissions(req, res) {
  res.json(await Submission.find().populate("rubricId", "title").sort({ createdAt: -1 }).lean());
}

async function findSubmissionOr404(id) {
  const submission = await Submission.findById(requireObjectId(id, "submission ID")).lean();
  if (!submission) throw new HttpError(404, "Submission not found");
  return submission;
}

// POST /api/submissions/:id/reviews -> new DRAFT review (never auto-approved).
// Calling it again adds another draft for comparison; approved reviews are untouched.
export async function generateReview(req, res) {
  const submission = await findSubmissionOr404(req.params.id);
  const rubric = await Rubric.findById(submission.rubricId).lean();
  if (!rubric) throw new HttpError(404, "Rubric for this submission not found");

  const draftFeedback = await generateDraftReview(rubric, submission); // 502 on failure; nothing saved
  const review = await Review.create({ submissionId: submission._id, draftFeedback, status: "draft" });
  res.status(201).json(review);
}

export async function listReviews(req, res) {
  const submission = await findSubmissionOr404(req.params.id);
  res.json(await Review.find({ submissionId: submission._id }).sort({ createdAt: -1, _id: -1 }).lean());
}
