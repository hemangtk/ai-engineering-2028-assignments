// Seeds two synthetic profiles (Beginner vs Advanced) for manual testing.
// Run: npm run seed
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import InterviewProfile from "../models/InterviewProfile.js";

export const SEED_PROFILES = [
  { role: "Frontend Developer", experienceLevel: "Intermediate", topics: ["JavaScript", "React", "browser APIs"] },
  { role: "Frontend Developer", experienceLevel: "Beginner", topics: ["JavaScript", "HTML", "CSS"] },
  { role: "Backend Developer", experienceLevel: "Advanced", topics: ["Node.js", "MongoDB", "system design"] },
];

try {
  await connectDB();
  for (const p of SEED_PROFILES) {
    await InterviewProfile.findOneAndUpdate({ role: p.role, experienceLevel: p.experienceLevel }, p, { upsert: true, runValidators: true });
  }
  console.log("Seeded", SEED_PROFILES.length, "profiles");
} catch (err) {
  console.error("Seed failed:", err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
