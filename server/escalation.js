const Alert = require("./models/Alert");
const OnCall = require("./models/OnCall");

const ESCALATE_AFTER_MS = 5 * 60 * 1000;

// 5 min se open alerts ko agle on-call ko do
async function runEscalation() {
  const cutoff = new Date(Date.now() - ESCALATE_AFTER_MS);
  const stale = await Alert.find({ status: "open", lastAssignedAt: { $lte: cutoff } });
  const team = await OnCall.find().sort({ order: 1 });
  if (team.length === 0) return;

  for (const alert of stale) {
    const next = Math.min(alert.escalationLevel + 1, team.length - 1);
    if (next === alert.escalationLevel) continue;
    alert.escalationLevel = next;
    alert.assignedTo = team[next].name;
    alert.lastAssignedAt = new Date();
    await alert.save();
  }
}

function startEscalation() {
  setInterval(() => runEscalation().catch(console.error), 30 * 1000);
}

module.exports = { runEscalation, startEscalation };
