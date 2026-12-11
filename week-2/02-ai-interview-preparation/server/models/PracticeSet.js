import mongoose from "mongoose";
export const RUBRICS = ["conceptual", "coding"];
const schema = new mongoose.Schema({
  profileId: { type: mongoose.Schema.Types.ObjectId, ref: "InterviewProfile", required: true, index: true },
  questionCount: { type: Number, required: true, min: 1, max: 10 },
  rubric: { type: String, enum: RUBRICS, default: "conceptual" },
  questionsText: { type: String, required: true, trim: true, maxlength: 20000 },
}, { timestamps: true }); // createdAt required by the brief
export default mongoose.model("PracticeSet", schema);
