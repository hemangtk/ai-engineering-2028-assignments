import React, { useEffect, useState } from "react";
import { api } from "./services/api.js";
import Dashboard from "./pages/Dashboard.jsx";
import Setup from "./pages/Setup.jsx";

export default function App() {
  const [page, setPage] = useState("Dashboard");
  const [rubrics, setRubrics] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [error, setError] = useState("");

  async function load() {
    const [r, s] = await Promise.all([api("/rubrics"), api("/submissions")]);
    setRubrics(r);
    setSubmissions(s);
  }
  const reload = () => load().catch((e) => setError(e.message));
  useEffect(() => { reload(); }, []);

  return (
    <div className="layout">
      <aside>
        <div className="brand">Review <span>Desk</span></div>
        <small>INSTRUCTOR DASHBOARD</small>
        <nav>
          {["Dashboard", "Setup"].map((p) => (
            <button key={p} className={page === p ? "active" : ""} onClick={() => setPage(p)}>{p}</button>
          ))}
        </nav>
        <footer>Week 2 · Assignment 03</footer>
      </aside>
      <main>
        {error && <div role="alert" className="error">{error}</div>}
        {page === "Dashboard" && <Dashboard submissions={submissions} reload={reload} />}
        {page === "Setup" && <Setup rubrics={rubrics} reload={reload} />}
      </main>
    </div>
  );
}
