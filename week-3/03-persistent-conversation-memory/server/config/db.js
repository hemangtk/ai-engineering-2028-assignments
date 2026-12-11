import mongoose from "mongoose";
export async function connectDB(uri = process.env.MONGO_URI || process.env.MONGODB_URI) {
  if (!uri) throw new Error("Set MONGO_URI in .env");
  await mongoose.connect(uri);
  console.log("MongoDB connected:", mongoose.connection.name);
}
