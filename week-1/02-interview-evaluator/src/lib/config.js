export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

export class ConfigError extends Error {}

/**
 * Reads configuration from an env object (process.env by default).
 * Never logs or returns secret VALUES in error messages, only variable names.
 */
export function loadConfig(env = process.env, { required = ["GEMINI_API_KEY"], defaultPort = 3000 } = {}) {
  const missing = required.filter((key) => !env[key] || !String(env[key]).trim());
  if (missing.length > 0) {
    throw new ConfigError(
      `Missing required environment variable(s): ${missing.join(", ")}. ` +
        "Copy .env.example to .env and fill in real values."
    );
  }
  const port = Number.parseInt(env.PORT ?? "", 10);
  return {
    geminiApiKey: env.GEMINI_API_KEY?.trim(),
    tavilyApiKey: env.TAVILY_API_KEY?.trim(),
    model: env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL,
    port: Number.isInteger(port) && port > 0 ? port : defaultPort,
  };
}
