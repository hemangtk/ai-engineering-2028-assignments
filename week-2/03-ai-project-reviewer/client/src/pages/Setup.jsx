import React, { useState } from "react";
import { api } from "../services/api.js";

// Pre-filled with the synthetic mock rubric from the brief.
const mockCriteria = [
  "Functionality: All required CRUD endpoints exist and behave as specified.",
  "Validation: Request bodies and IDs are validated before database writes.",
  "Error handling: Errors return correct status codes and safe messages.",
  "Code organization: Routes, controllers and models are separated and readable.",
].join("\n");

export default function Setup({ rubrics, reload }) {
  const [rubric, setRubric] = useState({ title: "Week 5 Task Manager API", assignmentInstructions: "Build an Express + MongoDB task API with CRUD, validation and error handling.", criteria: mockCriteria });
  const [sub, setSub] = useState({ rubricId: "", projectName: "", summary: "", codeExcerpt: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(path, body, after) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await api(path, "POST", body);
      after();
      await reload();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  function submitRubric(e) {
    e.preventDefault();
    // One criterion per line: "Name: description"
    const criteria = rubric.criteria.split("\n").map((l) => l.trim()).filter(Boolean).map((line) => {
      const [name, ...rest] = line.split(":");
      return { name: name.trim(), description: rest.join(":").trim() };
    });
    save("/rubrics", { ...rubric, criteria }, () => setMessage("Rubric saved."));
  }

  function submitSubmission(e) {
    e.preventDefault();
    save("/submissions", sub, () => {
      setMessage("Submission saved.");
      setSub((s) => ({ ...s, projectName: "", summary: "", codeExcerpt: "" }));
    });
  }

  return (
    <>
      <h1>Setup</h1>
      {error && <p role="alert" className="error">{error}</p>}
      {message && <p role="status">{message}</p>}
      <section className="panel">
        <h2>New rubric</h2>
        <form onSubmit={submitRubric}>
          <label>Title<input required value={rubric.title} onChange={(e) => setRubric({ ...rubric, title: e.target.value })} /></label>
          <label>Assignment instructions<textarea required value={rubric.assignmentInstructions} onChange={(e) => setRubric({ ...rubric, assignmentInstructions: e.target.value })} /></label>
          <label>Criteria (one per line, "Name: description")<textarea required value={rubric.criteria} onChange={(e) => setRubric({ ...rubric, criteria: e.target.value })} /></label>
          <button disabled={busy}>Save rubric</button>
        </form>
      </section>
      <section className="panel">
        <h2>New submission (synthetic data only)</h2>
        <form onSubmit={submitSubmission}>
          <label>Rubric
            <select required value={sub.rubricId} onChange={(e) => setSub({ ...sub, rubricId: e.target.value })}>
              <option value="">Select a rubric</option>
              {rubrics.map((r) => <option key={r._id} value={r._id}>{r.title}</option>)}
            </select>
          </label>
          <label>Project name<input required maxLength={200} value={sub.projectName} onChange={(e) => setSub({ ...sub, projectName: e.target.value })} /></label>
          <label>Summary<textarea required maxLength={5000} value={sub.summary} onChange={(e) => setSub({ ...sub, summary: e.target.value })} /></label>
          <label>Code excerpt (optional)<textarea maxLength={10000} value={sub.codeExcerpt} onChange={(e) => setSub({ ...sub, codeExcerpt: e.target.value })} /></label>
          <button disabled={busy}>Save submission</button>
        </form>
      </section>
    </>
  );
}
