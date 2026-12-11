import React, { useEffect, useState } from "react";
import { api } from "../services/api.js";

export default function Dashboard({ submissions, reload }) {
  const [selectedId, setSelectedId] = useState("");
  const [reviews, setReviews] = useState([]);
  const [edits, setEdits] = useState({}); // reviewId -> instructor's edited text
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const selected = submissions.find((s) => s._id === selectedId);
  const hasApproved = reviews.some((r) => r.status === "approved");

  async function loadReviews(id) {
    const list = await api(`/submissions/${id}/reviews`);
    setReviews(list);
    setEdits(Object.fromEntries(list.map((r) => [r._id, r.finalFeedback ?? r.draftFeedback])));
  }

  // Reviews come from MongoDB, so drafts and approvals are visible after refresh.
  useEffect(() => {
    setReviews([]);
    setError("");
    if (selectedId) loadReviews(selectedId).catch((e) => setError(e.message));
  }, [selectedId]);

  async function act(fn) {
    setPending(true);
    setError("");
    try {
      await fn();
      await loadReviews(selectedId);
      await reload(); // refresh submission status
    } catch (e) {
      setError(e.message); // no fake draft on failure
    } finally {
      setPending(false);
    }
  }

  const generate = () => act(() => api(`/submissions/${selectedId}/reviews`, "POST"));
  const approve = (review) => {
    if (!confirm("Approve and release this feedback?")) return;
    act(() => api(`/reviews/${review._id}/approve`, "PATCH", { finalFeedback: edits[review._id] }));
  };

  return (
    <>
      <h1>Submission reviews</h1>
      <section className="panel">
        <h2>Submissions</h2>
        {submissions.map((s) => (
          <div className="line" key={s._id}>
            <span>
              <strong>{s.projectName}</strong> <small>({s.rubricId?.title || "rubric missing"})</small>
            </span>
            <span>
              <span className="tag">{s.status}</span>{" "}
              <button className="secondary" disabled={pending} onClick={() => setSelectedId(s._id)}>
                {s._id === selectedId ? "Selected" : "Open"}
              </button>
            </span>
          </div>
        ))}
        {!submissions.length && <p>No submissions yet. Add one on the Setup page.</p>}
      </section>

      {selected && (
        <section className="panel">
          <h2>{selected.projectName}</h2>
          <p className="notes">{selected.summary}</p>
          {selected.codeExcerpt ? <pre className="notes bubble">{selected.codeExcerpt}</pre> : <p><em>No code excerpt provided.</em></p>}
          <button disabled={pending} onClick={generate}>
            {pending ? "Working…" : reviews.length ? "Generate another AI draft" : "Generate AI draft"}
          </button>
          {error && <p role="alert" className="error">{error}</p>}
        </section>
      )}

      {reviews.map((r) => (
        <section className="panel" key={r._id}>
          <span className="tag">{r.status === "approved" ? "Approved (released)" : "AI draft — not released"}</span>{" "}
          <small>{new Date(r.createdAt).toLocaleString()}</small>
          <div className="bubble">
            <strong>AI draft</strong>
            <p>{r.draftFeedback}</p>
          </div>
          {r.status === "approved" ? (
            <div className="bubble">
              <strong>Instructor-approved feedback</strong>
              <p>{r.finalFeedback}</p>
            </div>
          ) : (
            <>
              <label>
                Edit before approval
                <textarea rows={10} value={edits[r._id] ?? ""} onChange={(e) => setEdits({ ...edits, [r._id]: e.target.value })} />
              </label>
              <button disabled={pending || hasApproved || !edits[r._id]?.trim()} onClick={() => approve(r)}>
                Approve feedback
              </button>
              {hasApproved && <small> Another review is already approved; this draft is kept for comparison.</small>}
            </>
          )}
        </section>
      ))}
    </>
  );
}
