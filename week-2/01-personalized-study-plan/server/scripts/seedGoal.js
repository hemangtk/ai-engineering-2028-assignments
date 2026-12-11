// Seeds the synthetic React goal from the assignment brief.
// Run: npm run seed   (uses MONGO_URI from .env)
import "dotenv/config";
import mongoose from "mongoose";
import { pathToFileURL } from "node:url";
import { connectDB } from "../config/db.js";
import StudyGoal from "../models/StudyGoal.js";

export const SEED_SUBJECT = "React";

// Deadline = midnight UTC four calendar days after today -> 5 inclusive days.
export function buildSeedGoal(now = new Date()) {
  const deadline = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 4));
  return {
    subject: SEED_SUBJECT,
    topics: ["Hooks", "Routing", "Redux"],
    deadline,
    hoursPerDay: 1.5,
    proficiency: "Beginner",
    status: "active",
  };
}

// Upsert so running the script twice keeps a single React goal (and simply
// moves its deadline forward to today + 4).
export async function seedReactGoal(now = new Date()) {
  return StudyGoal.findOneAndUpdate({ subject: SEED_SUBJECT }, buildSeedGoal(now), {
    upsert: true,
    new: true,
    runValidators: true,
    setDefaultsOnInsert: true,
  });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await connectDB();
    const goal = await seedReactGoal();
    console.log("Seeded goal", goal._id.toString(), "deadline", goal.deadline.toISOString().slice(0, 10));
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
