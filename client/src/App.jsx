import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/api";

export default function App() {
  const [alerts, setAlerts] = useState([]);
  const [team, setTeam] = useState([]);

  const load = async () => {
    try {
      setAlerts(await (await fetch(`${API}/alerts`)).json());
      setTeam(await (await fetch(`${API}/oncall`)).json());
    } catch (err) {
      console.error("Could not load data", err);
    }
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, []);

  const act = async (id, action) => {
    await fetch(`${API}/alerts/${id}/${action}`, { method: "PATCH" });
    load();
  };

  return (
    <div className="page">
      <div className="card">
        <h1>Alert Router</h1>
        <p className="oncall">On-call order: {team.map((m) => m.name).join(" ? ")}</p>
        {alerts.length === 0 ? (
          <p className="empty">No alerts yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Service</th><th>Message</th><th>Severity</th><th>Count</th>
                <th>Assigned</th><th>Status</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((a) => (
                <tr key={a._id}>
                  <td>{a.service}</td>
                  <td>{a.message}</td>
                  <td><span className={`badge sev-${a.severity}`}>{a.severity}</span></td>
                  <td>{a.count}</td>
                  <td>{a.assignedTo}</td>
                  <td><span className={`badge st-${a.status}`}>{a.status}</span></td>
                  <td>
                    {a.status === "open" && (
                      <button className="btn-ack" onClick={() => act(a._id, "acknowledge")}>Acknowledge</button>
                    )}
                    {a.status !== "resolved" && (
                      <button className="btn-resolve" onClick={() => act(a._id, "resolve")}>Resolve</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
