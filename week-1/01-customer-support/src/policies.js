/**
 * Company policy lives in data, separate from user input and from the prompt
 * template, so support managers can update it without touching prompt code.
 */
export const COMPANY_POLICIES = Object.freeze([
  "Returns are accepted within seven days of delivery.",
  "Refunds take five to seven business days after approval.",
  "Damaged products are eligible for replacement after verification.",
  "Orders may be cancelled only before shipment.",
]);

export const ALLOWED_TONES = Object.freeze(["professional", "friendly", "apologetic"]);

export const TONE_GUIDE = Object.freeze({
  professional: "Courteous, clear and concise. Formal wording, no slang.",
  friendly: "Warm and conversational while staying accurate and respectful.",
  apologetic: "Open with a sincere apology for the inconvenience and stay empathetic throughout.",
});
