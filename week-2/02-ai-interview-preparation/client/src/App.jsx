import React, { useEffect, useState } from "react";
import { api } from "./services/api.js";
import Profiles from "./pages/Profiles.jsx";
import Practice from "./pages/Practice.jsx";
import History from "./pages/History.jsx";

export default function App() {
  const [page, setPage] = useState("Profiles");
  const [profiles, setProfiles] = useState([]);
  const [profileId, setProfileId] = useState(""); // shared selection across pages
  const [error, setError] = useState("");

  async function loadProfiles() {
    setProfiles(await api("/profiles"));
  }
  useEffect(() => {
    loadProfiles().catch((e) => setError(e.message));
  }, []);

  const shared = { profiles, profileId, setProfileId };
  return (
    <div className="layout">
      <aside>
        <div className="brand">Interview <span>Prep</span></div>
        <small>PRACTICE WORKSPACE</small>
        <nav>
          {["Profiles", "Practice", "History"].map((p) => (
            <button key={p} className={page === p ? "active" : ""} onClick={() => setPage(p)}>{p}</button>
          ))}
        </nav>
        <footer>Week 2 · Assignment 02</footer>
      </aside>
      <main>
        {error && <div role="alert" className="error">{error}</div>}
        {page === "Profiles" && <Profiles {...shared} reload={loadProfiles} />}
        {page === "Practice" && <Practice {...shared} />}
        {page === "History" && <History {...shared} />}
      </main>
    </div>
  );
}
