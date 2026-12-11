import mongoose from "mongoose";
// Lifecycle: draft (AI text only) -> approved (instructor's finalFeedback saved separately).
const schema = new mongoose.Schema({
  submissionId: { type: mongoose.Schema.Types.ObjectId, ref: "Submission", required: true, index: true },
  draftFeedback: { type: String, required: true, trim: true, maxlength: 20000 },
  finalFeedback: { type: String, trim: true, maxlength: 20000 },
  status: { type: String, enum: ["draft", "approved"], default: "draft" },
  approvedAt: { type: Date },
}, { timestamps: true });
export default mongoose.model("Review", schema);
