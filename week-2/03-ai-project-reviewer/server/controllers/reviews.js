import Review from "../models/Review.js";
import Submission from "../models/Submission.js";
import { HttpError } from "../utils/errors.js";
import { requireObjectId, requireText } from "../utils/validation.js";

// PATCH /api/reviews/:id/approve { finalFeedback }
// An explicit instructor action. The AI draft is kept; the edited text is saved
// separately in finalFeedback.
export async function approveReview(req, res) {
  const id = requireObjectId(req.params.id, "review ID");
  const finalFeedback = requireText(req.body?.finalFeedback, "finalFeedback", 20000);

  const review = await Review.findById(id).lean();
  if (!review) throw new HttpError(404, "Review not found");
  if (review.status === "approved") throw new HttpError(409, "Review is already approved");
  // One released review per submission; other drafts stay as drafts.
  if (await Review.exists({ submissionId: review.submissionId, status: "approved" })) {
    throw new HttpError(409, "This submission already has an approved review");
  }

  // Conditional update: only a draft can become approved. If two requests race,
  // only one matches { status: "draft" }; the other gets 409.
  const approved = await Review.findOneAndUpdate(
    { _id: id, status: "draft" },
    { $set: { status: "approved", finalFeedback, approvedAt: new Date() } },
    { new: true, runValidators: true },
  );
  if (!approved) throw new HttpError(409, "Review is already approved");

  // Keep the submission lifecycle consistent with the approval.
  // (Two separate writes - not a transaction; see README limitations.)
  await Submission.updateOne({ _id: approved.submissionId }, { $set: { status: "reviewed" } });
  res.json(approved);
}
