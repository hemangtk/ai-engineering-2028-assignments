import mongoose from "mongoose";
export const EXPERIENCE_LEVELS = ["Beginner", "Intermediate", "Advanced"];
const schema = new mongoose.Schema({
  role: { type: String, required: true, trim: true, maxlength: 100 },
  experienceLevel: { type: String, required: true, enum: EXPERIENCE_LEVELS },
  topics: {
    type: [{ type: String, trim: true, maxlength: 60 }],
    validate: {
      validator: (v) => v.length > 0 && v.length <= 10 && v.every((t) => t.trim().length > 0),
      message: "topics must contain 1-10 non-empty values",
    },
  },
}, { timestamps: true });
export default mongoose.model("InterviewProfile", schema);
