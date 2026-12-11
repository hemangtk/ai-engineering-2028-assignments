// Seeds the mock rubric and three synthetic submissions. Run: npm run seed
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Rubric from "../models/Rubric.js";
import Submission from "../models/Submission.js";
import { MOCK_RUBRIC, sampleSubmissions } from "./sampleData.js";

try {
  await connectDB();
  const rubric = await Rubric.findOneAndUpdate({ title: MOCK_RUBRIC.title }, MOCK_RUBRIC, { upsert: true, new: true, runValidators: true });
  for (const s of sampleSubmissions(rubric._id)) {
    await Submission.updateOne({ projectName: s.projectName }, { $setOnInsert: s }, { upsert: true });
  }
  console.log("Seeded rubric", rubric._id.toString(), "and sample submissions");
} catch (err) {
  console.error("Seed failed:", err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
