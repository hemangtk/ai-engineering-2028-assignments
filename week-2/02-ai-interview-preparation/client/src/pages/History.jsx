import React, { useEffect, useState } from "react";
import { api } from "../services/api.js";
import ProfileSelect from "./ProfileSelect.jsx";

// Saved feedback comes from MongoDB, so it is still here after a refresh.
export default function History({ profiles, profileId, setProfileId }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setReviews([]);
    setError("");
    if (!profileId) return;
    setLoading(true);
    api(`/profiles/${profileId}/reviews`)
      .then(setReviews)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [profileId]);

  return (
    <>
      <h1>Feedback history</h1>
      <section className="panel">
        <ProfileSelect profiles={profiles} profileId={profileId} setProfileId={setProfileId} />
      </section>
      {loading && <p role="status">Loading…</p>}
      {error && <p role="alert" className="error">{error}</p>}
      {reviews.map((r) => (
        <section className="panel" key={r._id}>
          <span className="tag">{r.rubric}</span> <small>{new Date(r.createdAt).toLocaleString()}</small>
          <h2>{r.question}</h2>
          <div className="bubble"><strong>Answer</strong><p>{r.answer}</p></div>
          <div className="bubble"><strong>Feedback</strong><p>{r.feedback}</p></div>
        </section>
      ))}
      {profileId && !loading && !reviews.length && !error && <p>No saved feedback for this profile yet.</p>}
    </>
  );
}
