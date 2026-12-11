import { buildSystemInstruction, buildUserContent } from "./prompt.js";

export class EmptyModelResponseError extends Error {
  constructor() {
    super("The model returned an empty response");
    this.name = "EmptyModelResponseError";
  }
}

/**
 * Business service that drafts a reply. The Gemini client is injected so the
 * service can be tested with a fake client (no API key needed in tests).
 */
export function createSupportService({ client, model, temperature = 0.3, maxOutputTokens = 1024 }) {
  const systemInstruction = buildSystemInstruction();

  return {
    async draftReply({ customerName, complaint, tone }) {
      const result = await client.models.generateContent({
        model,
        contents: buildUserContent({ customerName, complaint, tone }),
        config: { systemInstruction, temperature, maxOutputTokens },
      });
      // `result.text` is the SDK's convenience getter for the generated text.
      const text = typeof result?.text === "string" ? result.text.trim() : "";
      if (!text) throw new EmptyModelResponseError();
      return text;
    },
  };
}
