import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { setLlm } from "../services/llm.service.js";

// In-memory MongoDB for tests (downloads a mongod binary on first run).
let mongo;
export async function startDb() {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await Promise.all(Object.values(mongoose.models).map((m) => m.init())); // build indexes
}
export async function stopDb() {
  await mongoose.disconnect();
  await mongo?.stop();
}
export async function clearDb() {
  await Promise.all(Object.values(mongoose.models).map((m) => m.deleteMany({})));
}

// Fake LangChain model: records every call and returns whatever reply() gives.
export function useFakeModel(reply = () => "Day 1: Hooks basics (45 min) ...") {
  const fake = {
    calls: [],
    reply,
    async invoke(messages) {
      fake.calls.push(messages);
      const value = await fake.reply(messages);
      return { text: value };
    },
  };
  setLlm(fake);
  return fake;
}
