// Small error classes so controllers can throw and the central error
// handler in app.js can choose the right HTTP status.

// A deterministic, expected failure (bad input, missing record, stale preview...).
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

// The model provider failed or returned nothing useful -> HTTP 502.
export class AiServiceError extends Error {
  constructor(message = "AI service failed") {
    super(message);
    this.name = "AiServiceError";
    this.status = 502;
  }
}
