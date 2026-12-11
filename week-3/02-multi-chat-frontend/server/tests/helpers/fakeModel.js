// A fake LangChain-style model for tests. It records every message list it
// receives so tests can assert the exact model input, and can be switched to
// fail ("throw") or return blank text ("empty") to test HTTP 502 handling.
export function createFakeModel() {
  const fake = {
    calls: [],
    mode: "ok",
    async invoke(messages) {
      fake.calls.push(messages.map((m) => ({ ...m })));
      if (fake.mode === "throw") throw new Error("Simulated provider outage");
      if (fake.mode === "empty") return { text: "   " };
      const lastUser = messages.at(-1).content;
      return { text: `Reply ${fake.calls.length} to: ${lastUser}` };
    },
    lastCall() {
      return fake.calls.at(-1);
    },
  };
  return fake;
}
