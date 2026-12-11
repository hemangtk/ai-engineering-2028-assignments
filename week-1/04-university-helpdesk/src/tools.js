import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { getUniversityInformation, listTopics } from "./lookup.js";

export const TOOL_NAME = "get_university_information";

export const universityInformationSchema = z.object({
  topic: z
    .string()
    .trim()
    .min(1)
    .max(60)
    .describe(
      `One university topic to look up, e.g. ${listTopics().map((t) => `"${t}"`).join(", ")}. ` +
        "Pass a single topic per call; call the tool again for additional topics."
    ),
});

/**
 * LangChain tool = callback (does the work on OUR server) + metadata the model
 * sees (name, description, Zod schema). Zod validates the arguments' shape; it
 * does not establish that a policy exists - the lookup decides that.
 */
export function createUniversityInformationTool({ lookup = getUniversityInformation } = {}) {
  return tool(
    async ({ topic }) => {
      const result = lookup(topic);
      return JSON.stringify(result);
    },
    {
      name: TOOL_NAME,
      description:
        "Retrieves the official internal university policy/information for ONE topic (attendance, examination dates, fee deadlines, library hours, assignment late penalties, scholarship eligibility). Returns { found, topic, information } or a not-found result listing available topics. Use it for every university-specific fact.",
      schema: universityInformationSchema,
    }
  );
}
