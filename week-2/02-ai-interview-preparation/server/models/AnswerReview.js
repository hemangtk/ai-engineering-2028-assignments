import mongoose from "mongoose";
import { RUBRICS } from "./PracticeSet.js";
const schema = new mongoose.Schema({
  profileId: { type: mongoose.Schema.Types.ObjectId, ref: "InterviewProfile", required: true, index: true },
  question: { type: String, required: true, trim: true, maxlength: 1000 },
  answer: { type: String, required: true, trim: true, maxlength: 5000 },
  rubric: { type: String, enum: RUBRICS, default: "conceptual" },
  feedback: { type: String, required: true, trim: true, maxlength: 20000 },
}, { timestamps: true });
export default mongoose.model("AnswerReview", schema);
