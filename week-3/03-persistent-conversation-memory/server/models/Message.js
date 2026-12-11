import mongoose from "mongoose";

// conversationId stores the Conversation's string _id. It is a plain
// reference: MongoDB does NOT enforce it like a SQL foreign key.
const schema = new mongoose.Schema(
  {
    conversationId: { type: String, required: true, ref: "Conversation" },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true, maxlength: 50000 },
  },
  { timestamps: true },
);

// Supports "this conversation's messages in chronological order",
// with _id as the tie-breaker when two createdAt values are equal.
schema.index({ conversationId: 1, createdAt: 1, _id: 1 });

export default mongoose.model("Message", schema);
