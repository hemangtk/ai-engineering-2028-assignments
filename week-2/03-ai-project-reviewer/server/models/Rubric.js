import mongoose from "mongoose";
const criterionSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
}, { _id: false });
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  criteria: {
    type: [criterionSchema],
    validate: { validator: (v) => v.length > 0 && v.length <= 10, message: "Provide 1-10 criteria" },
  },
  assignmentInstructions: { type: String, required: true, trim: true, maxlength: 5000 },
}, { timestamps: true });
export default mongoose.model("Rubric", schema);
