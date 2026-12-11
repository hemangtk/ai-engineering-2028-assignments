// Step 4 of the brief: call the tool directly (no AI, no API key needed).
// Run: npm run try-tool
import { createUniversityInformationTool } from "../src/tools.js";

const t = createUniversityInformationTool();
console.log("valid topic   ->", await t.invoke({ topic: "Library" }));
console.log("unknown topic ->", await t.invoke({ topic: "hostel wifi" }));
try {
  await t.invoke({ topic: 42 });
} catch (error) {
  console.log("invalid type  ->", error.constructor.name, "-", error.message.split("\n")[0]);
}
