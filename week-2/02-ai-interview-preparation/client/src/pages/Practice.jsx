import React, { useEffect, useState } from "react";
import { api } from "../services/api.js";
import ProfileSelect from "./ProfileSelect.jsx";

export default function Practice({ profiles, profileId, setProfileId }) {
  const [count, setCount] = useState(5);
  const [rubric, setRubric] = useState("conceptual"); // bonus rubric selector
  const [sets, setSets] = useState([]); // saved practice sets for this profile
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [review, setReview] = useState(null);
  const [pending, setPending] = useState(""); // "" | "generate" | "review"
  const [error, setError] = useState("");

  // Load saved sets whenever the selected profile changes; clear stale results.
  useEffect(() => {
    setSets([]);
    setReview(null);
    setError("");
    if (!profileId) return;
    api(`/profiles/${profileId}/practice-sets`).then(setSets).catch((e) => setError(e.message));
  }, [profileId]);

  async function generate() {
    setPending("generate");
    setError("");
    try {
      const set = await api("/practice/generate", "POST", { profileId, questionCount: Number(count), rubric });
      setSets((s) => [set, ...s]);
    } catch (e) {
      setError(e.message); // no fake questions on failure
    } finally {
      setPending("");
    }
  }

  async function submitAnswer(e) {
    e.preventDefault();
    setPending("review");
    setError("");
    setReview(null);
    try {
      setReview(await api("/practice/review", "POST", { profileId, question, answer, rubric }));
    } catch (err) {
      setError(err.message);
    } finally {
      setPending("");
    }
  }

  const busy = pending !== "";
  return (
    <>
      <h1>Practice</h1>
      <section className="panel">
        <div className="formgrid">
          <ProfileSelect profiles={profiles} profileId={profileId} setProfileId={setProfileId} disabled={busy} />
          <label>Number of questions (1–10)
            <input type="number" min="1" max="10" step="1" value={count} onChange={(e) => setCount(e.target.value)} />
          </label>
          <label>Interview type
            <select value={rubric} onChange={(e) => setRubric(e.target.value)}>
              <option value="conceptual">Conceptual</option>
              <option value="coding">Coding</option>
            </select>
          </label>
        </div>
        <button disabled={!profileId || busy} onClick={generate}>
          {pending === "generate" ? "Generating…" : "Generate questions"}
        </button>
      </section>
      {error && <p role="alert" className="error">{error}</p>}
      {sets.map((s) => (
        <section className="panel" key={s._id}>
          <span className="tag">{s.questionCount} questions · {s.rubric}</span>{" "}
          <small>{new Date(s.createdAt).toLocaleString()}</small>
          <p className="notes">{s.questionsText}</p>
        </section>
      ))}
      <section className="panel">
        <h2>Answer a question</h2>
        <form onSubmit={submitAnswer}>
          <label>Question<input required maxLength={1000} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Explain closures" /></label>
          <label>Your answer<textarea required maxLength={5000} value={answer} onChange={(e) => setAnswer(e.target.value)} /></label>
          <button disabled={!profileId || busy || !question.trim() || !answer.trim()}>
            {pending === "review" ? "Evaluating…" : "Get feedback"}
          </button>
        </form>
        {review && (
          <div className="bubble">
            <strong>Feedback ({review.rubric})</strong>
            <p>{review.feedback}</p>
          </div>
        )}
      </section>
    </>
  );
}
