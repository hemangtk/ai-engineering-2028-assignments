// An error with an HTTP status we choose on purpose (400, 404, 409 ...).
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

// Any failure of the AI provider (network error, quota, empty answer).
// The error handler turns it into HTTP 502 so it is never confused with a
// validation problem (400) or a bug/database problem (500).
export class AiServiceError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "AiServiceError";
    this.status = 502;
  }
}
