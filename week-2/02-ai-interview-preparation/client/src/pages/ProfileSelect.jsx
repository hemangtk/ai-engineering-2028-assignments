import React from "react";
export default function ProfileSelect({ profiles, profileId, setProfileId, disabled }) {
  return (
    <label>
      Interview profile
      <select value={profileId} disabled={disabled} onChange={(e) => setProfileId(e.target.value)}>
        <option value="">Select a profile</option>
        {profiles.map((p) => (
          <option key={p._id} value={p._id}>
            {p.role} · {p.experienceLevel} · {p.topics.join(", ")}
          </option>
        ))}
      </select>
    </label>
  );
}
