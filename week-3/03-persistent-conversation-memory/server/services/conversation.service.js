// MongoDB-backed conversation memory (replaces the Map from Assignment 01).
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

export const TITLE_LENGTH = 100;

// Read ONLY this conversation's messages, oldest first. _id breaks ties when
// timestamps are equal. lean() + projection return plain { role, content }
// objects — exactly the format the model needs.
export async function getHistory(conversationId) {
  return Message.find({ conversationId })
    .sort({ createdAt: 1, _id: 1 })
    .select({ role: 1, content: 1, _id: 0 })
    .lean();
}

// Called only after a successful, non-empty model reply.
// Step 1: upsert metadata. $setOnInsert sets the title only when the
//         conversation is created, so later turns keep the original title;
//         Mongoose timestamps bump updatedAt on every turn.
// Step 2: insert the user + assistant messages. insertMany creates the
//         ObjectIds in array order, so even with an identical createdAt the
//         user message sorts before the assistant message.
// NOT atomic: if step 2 fails after step 1, the conversation metadata exists
// (or has a newer updatedAt) without the new messages. The error is still
// returned as HTTP 500, so the client never sees a false success.
export async function saveTurn(conversationId, userText, assistantText) {
  await Conversation.updateOne(
    { _id: conversationId },
    { $setOnInsert: { title: userText.slice(0, TITLE_LENGTH) } },
    { upsert: true, runValidators: true },
  );
  await Message.insertMany([
    { conversationId, role: "user", content: userText },
    { conversationId, role: "assistant", content: assistantText },
  ]);
}

export async function listConversations(limit = 100) {
  const docs = await Conversation.find()
    .sort({ updatedAt: -1, _id: 1 })
    .limit(limit)
    .select({ title: 1, updatedAt: 1 })
    .lean();
  return docs.map((c) => ({ id: c._id, title: c.title, updatedAt: c.updatedAt }));
}

export async function conversationExists(conversationId) {
  return Boolean(await Conversation.exists({ _id: conversationId }));
}

export async function deleteConversation(conversationId) {
  await Message.deleteMany({ conversationId });
  await Conversation.deleteOne({ _id: conversationId });
}
