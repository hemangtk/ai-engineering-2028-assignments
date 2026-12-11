import mongoose from "mongoose";

// _id is the client's conversation ID string (e.g. a UUID), not an ObjectId.
const schema = new mongoose.Schema(
  {
    _id: { type: String, required: true, match: /^[A-Za-z0-9_-]{1,100}$/ },
    title: { type: String, required: true, trim: true, maxlength: 100 },
  },
  { timestamps: true },
);

// For GET /api/conversations (most recently updated first).
schema.index({ updatedAt: -1 });

export default mongoose.model("Conversation", schema);
