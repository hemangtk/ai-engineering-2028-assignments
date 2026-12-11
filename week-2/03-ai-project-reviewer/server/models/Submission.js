import mongoose from "mongoose";
// Lifecycle: pending -> reviewed (set only when an instructor approves a review).
const schema = new mongoose.Schema({
  rubricId: { type: mongoose.Schema.Types.ObjectId, ref: "Rubric", required: true },
  projectName: { type: String, required: true, trim: true, maxlength: 200 },
  summary: { type: String, required: true, trim: true, maxlength: 5000 },
  codeExcerpt: { type: String, default: "", maxlength: 10000 },
  status: { type: String, enum: ["pending", "reviewed"], default: "pending" },
}, { timestamps: true });
export default mongoose.model("Submission", schema);
