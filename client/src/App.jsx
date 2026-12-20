import { useEffect, useState } from "react";
import "./App.css";

const API = (import.meta.env.VITE_API_URL || "http://localhost:5000") + "/api";

// same delays as server/escalation.js, in seconds
const DELAYS = { critical: 120, high: 300, medium: 300, low: 600 };

// small helper: calls the API and throws the server's error message
async function request(path, options) {
  const res = await fetch(`${API}${path}`, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

function countdownText(alert, now, lastLevel) { if (lastLevel >= 0 && alert.escalationLevel >= lastLevel) return "last on-call reached";
  const delay = (DELAYS[alert.severity] || DELAYS.low) * 1000;
  const end = new Date(alert.lastAssignedAt).getTime() + delay;
  const left = Math.max(0, Math.ceil((end - now) / 1000));
  if (left === 0) return "escalating now";
  const secs = String(left % 60).padStart(2, "0");
  return `escalates in ${Math.floor(left / 60)}:${secs}`;
}

export default function App() {
  const [alerts, setAlerts] = useState([]);
  const [team, setTeam] = useState([]);
  const [now, setNow] = useState(Date.now());
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [openHistory, setOpenHistory] = useState(null);
  const [form, setForm] = useState({ service: "", message: "", severity: "medium" });
  const [notice, setNotice] = useState(null);

  const load = async () => {
    try {
      setAlerts(await request("/alerts"));
      setTeam(await request("/oncall"));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    load();
    const poll = setInterval(load, 5000); // refresh data
    const tick = setInterval(() => setNow(Date.now()), 1000); // countdown
    return () => {
      clearInterval(poll);
      clearInterval(tick);
    };
  }, []);

  const act = async (id, action) => {
    try {
      await request(`/alerts/${id}/${action}`, { method: "PATCH" });
      load();
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    }
  };

  const send = async (e) => {
    e.preventDefault();
    try {
      const data = await request("/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setNotice({ type: "ok", text: data.duplicate ? "Merged into existing alert" : "Alert sent" });
      setForm({ ...form, message: "" });
      load();
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    }
  };

  const q = search.trim().toLowerCase();
  const shown = alerts.filter(
    (a) =>
      (statusFilter === "all" || a.status === statusFilter) &&
      (severityFilter === "all" || a.severity === severityFilter) &&
      (!q || a.service.toLowerCase().includes(q) || a.message.toLowerCase().includes(q))
  );
  const countOf = (status) => alerts.filter((a) => a.status === status).length;

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <span className="logo">Alert Router</span>
          <span className="live"><span className="live-dot" /> Live</span>
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <h1>The right alert, to the right person.</h1>
          <p>Monitoring and escalation for your team.</p>
          <div className="chips">
            {team.map((m, i) => (
              <span key={m._id} className="chip-wrap">
                {i > 0 && <span className="arrow">&rarr;</span>}
                <span className="chip">{m.name}</span>
              </span>
            ))}
          </div>
        </section>

        <section className="stats">
          {[["open", "Open"], ["acknowledged", "Acknowledged"], ["resolved", "Resolved"]].map(([key, label]) => (
            <div key={key} className="stat">
              <div className="stat-number">{countOf(key)}</div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </section>

        <section className="card">
          <h2>Send a test alert</h2>
          <form className="send-form" onSubmit={send}>
            <input
              placeholder="Service (e.g. payment)"
              value={form.service}
              onChange={(e) => setForm({ ...form, service: e.target.value })}
            />
            <input
              placeholder="Message (e.g. DB timeout)"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
            <select value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
            <button type="submit" className="btn primary">Send</button>
          </form>
          {notice && <p className={`notice ${notice.type}`}>{notice.text}</p>}
        </section>

        <section className="filters">
          <input
            placeholder="Search service or message"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="open">Open</option>
            <option value="acknowledged">Acknowledged</option>
            <option value="resolved">Resolved</option>
          </select>
          <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)}>
            <option value="all">All severities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </section>

        <section className="list">
          {shown.length === 0 && <p className="empty">No alerts to show.</p>}
          {shown.map((a) => (
            <article key={a._id} className={`alert-card ${a.status === "resolved" ? "is-resolved" : ""}`}>
              <div className="alert-top">
                <div>
                  <div className="alert-service">{a.service}</div>
                  <div className="alert-message">{a.message}</div>
                </div>
                <div className="pills">
                  {a.count > 1 && <span className="pill count">x{a.count}</span>}
                  <span className={`pill sev-${a.severity}`}>{a.severity}</span>
                  <span className={`pill st-${a.status}`}>{a.status}</span>
                </div>
              </div>

              <div className="alert-meta">
                <span>Assigned to <strong>{a.assignedTo || "nobody"}</strong></span>
                {a.status === "open" && <span className="countdown">{countdownText(a, now, team.length - 1)}</span>}
              </div>

              <div className="actions">
                {a.status === "open" && (
                  <button className="btn primary" onClick={() => act(a._id, "acknowledge")}>Acknowledge</button>
                )}
                {a.status !== "resolved" && (
                  <button className="btn" onClick={() => act(a._id, "resolve")}>Resolve</button>
                )}
                <button className="btn link" onClick={() => setOpenHistory(openHistory === a._id ? null : a._id)}>
                  {openHistory === a._id ? "Hide history" : "History"}
                </button>
              </div>

              {openHistory === a._id && (
                <ul className="history">
                  {(a.history || []).length === 0 && <li>No history yet.</li>}
                  {(a.history || []).map((h, i) => (
                    <li key={i}>
                      <span>{new Date(h.at).toLocaleTimeString()}</span>
                      <strong>{h.event}</strong>
                      <span>{h.note}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </section>
      </main>
    </>
  );
}



