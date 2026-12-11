import React, { useEffect, useState } from "react";
import { api } from "../services/api.js";

// Preview -> (edit) -> Confirm flow for AI study plans.
// Preview and Regenerate never save anything; only Confirm writes to MongoDB.
export default function AiPlanPreview({ goals, reload }) {
  const [goalId, setGoalId] = useState("");
  const [preview, setPreview] = useState(null); // response of /plans/preview
  const [draft, setDraft] = useState(""); // student-editable plan text
  const [status, setStatus] = useState("idle"); // idle | previewing | confirming
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const busy = status !== "idle";
  const selectedGoal = goals.find((g) => g._id === goalId);

  function clearPreview() {
    setPreview(null);
    setDraft("");
  }

  // If the goal is edited (on the Goals page) after a preview, its updatedAt
  // changes and the preview is stale: drop it so the student must regenerate.
  useEffect(() => {
    if (preview && (!selectedGoal || selectedGoal.updatedAt !== preview.goalVersion)) {
      clearPreview();
      setMessage("The goal changed, so the old preview was discarded.");
    }
  }, [goals]); // eslint-disable-line react-hooks/exhaustive-deps

  function selectGoal(id) {
    setGoalId(id);
    clearPreview(); // never show a preview that belongs to another goal
    setError("");
    setMessage("");
  }

  async function generatePreview() {
    if (!goalId || busy) return;
    setStatus("previewing");
    setError("");
    setMessage("");
    try {
      const data = await api("/plans/preview", "POST", { goalId });
      setPreview(data);
      setDraft(data.generatedPlan);
    } catch (e) {
      setError(e.message);
    } finally {
      setStatus("idle");
    }
  }

  async function confirm() {
    if (!preview || busy || !draft.trim()) return;
    setStatus("confirming");
    setError("");
    try {
      await api("/plans/confirm", "POST", {
        goalId: preview.goalId,
        goalVersion: preview.goalVersion,
        generatedPlan: draft,
        previewId: preview.previewId, // bonus: duplicate clicks save one plan
      });
      clearPreview();
      setMessage("Plan saved.");
      await reload();
    } catch (e) {
      setError(e.message);
      if (e.status === 409) clearPreview(); // stale: a fresh preview is required
    } finally {
      setStatus("idle");
    }
  }

  return (
    <section className="panel">
      <h2>AI plan preview</h2>
      <p>Generate a day-wise plan, review or edit it, then save it. Nothing is saved until you confirm.</p>
      <label>
        Study goal
        <select value={goalId} disabled={busy} onChange={(e) => selectGoal(e.target.value)}>
          <option value="">Select a goal</option>
          {goals.map((g) => (
            <option key={g._id} value={g._id}>
              {g.subject} (due {g.deadline.slice(0, 10)})
            </option>
          ))}
        </select>
      </label>
      {error && <p role="alert" className="error">{error}</p>}
      {message && <p role="status">{message}</p>}
      {status === "previewing" && <p role="status">Generating preview…</p>}
      {preview && (
        <>
          <p>
            <span className="tag">{preview.days} day(s)</span>{" "}
            <span className="tag">{preview.availableHours} hours available</span>
          </p>
          <label>
            Draft plan (you can edit before saving)
            <textarea rows={14} value={draft} maxLength={50000} onChange={(e) => setDraft(e.target.value)} />
          </label>
        </>
      )}
      <div className="actions">
        <button type="button" disabled={!goalId || busy} onClick={generatePreview}>
          {preview ? "Regenerate" : "✨ Preview AI plan"}
        </button>
        {preview && (
          <>
            <button type="button" disabled={busy || !draft.trim()} onClick={confirm}>
              {status === "confirming" ? "Saving…" : "Confirm & save"}
            </button>
            <button type="button" className="secondary" disabled={busy} onClick={clearPreview}>
              Discard
            </button>
          </>
        )}
      </div>
    </section>
  );
}
