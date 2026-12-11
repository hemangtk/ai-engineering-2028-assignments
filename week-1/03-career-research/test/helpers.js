/**
 * Starts an Express app on an ephemeral port and returns a tiny client.
 * Uses Node's built-in fetch, so no extra test dependency is required.
 */
export async function startServer(app) {
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  return {
    baseUrl,
    async post(path, body, { raw = false } = {}) {
      const res = await fetch(baseUrl + path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: raw ? body : JSON.stringify(body),
      });
      const text = await res.text();
      let json;
      try {
        json = JSON.parse(text);
      } catch {
        json = undefined;
      }
      return { status: res.status, body: json, text };
    },
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

/** Collects log lines instead of printing them, so tests can assert on them. */
export function createMemoryLogger() {
  const lines = [];
  const push = (...args) => lines.push(args.map(String).join(" "));
  return { lines, log: push, info: push, warn: push, error: push };
}
