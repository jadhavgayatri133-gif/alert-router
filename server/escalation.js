const Alert = require("./models/Alert");
const OnCall = require("./models/OnCall");

const ESCALATE_AFTER_MS = {
  critical: 2 * 60 * 1000, // 2 min
  high: 5 * 60 * 1000,     // 5 min
  medium: 5 * 60 * 1000,   // 5 min
  low: 10 * 60 * 1000,     // 10 min
};

async function runEscalation() {
  const team = await OnCall.find().sort({ order: 1 });
  if (team.length === 0) return;

  for (const alert of await Alert.find({ status: "open" })) {
    const delay = ESCALATE_AFTER_MS[alert.severity] || ESCALATE_AFTER_MS.low;
    const cutoff = new Date(Date.now() - delay);
    if (alert.lastAssignedAt >= cutoff) continue;
    const next = Math.min(alert.escalationLevel + 1, team.length - 1);
    if (next === alert.escalationLevel) continue;
    alert.escalationLevel = next;
    alert.assignedTo = team[next].name;
    alert.lastAssignedAt = new Date();
    alert.history.push({ event: "escalated", note: `moved to ${team[next].name}` });
    await alert.save();
  }
}

function startEscalation() {
  setInterval(() => runEscalation().catch(console.error), 30 * 1000);
}

module.exports = { runEscalation, startEscalation };
