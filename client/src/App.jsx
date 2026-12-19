import { useEffect, useState } from "react";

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
    <div style={{ padding: 20 }}>
      <h1>Alert Router</h1>
      <p>On-call order: {team.map((m) => m.name).join(" ? ")}</p>
      <table border="1" cellPadding="8">
        <thead>
          <tr>
            <th>Service</th><th>Message</th><th>Severity</th><th>Count</th>
            <th>Assigned</th><th>Status</th><th>Action</th>
          </tr>
        </thead>
        <tbody>
          {alerts.map((a) => (
            <tr key={a._id}>
              <td>{a.service}</td><td>{a.message}</td><td>{a.severity}</td>
              <td>{a.count}</td><td>{a.assignedTo}</td><td>{a.status}</td>
              <td>
                {a.status === "open" && (
                  <button onClick={() => act(a._id, "acknowledge")}>Acknowledge</button>
                )}
                {a.status !== "resolved" && (
                  <button onClick={() => act(a._id, "resolve")}>Resolve</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
