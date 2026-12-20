const router = require("express").Router();
const mongoose = require("mongoose");
const Alert = require("../models/Alert");
const OnCall = require("../models/OnCall");

const DUP_WINDOW_MS = 10 * 60 * 1000;
const SEVERITIES = ["low", "medium", "high", "critical"];

// naya alert (duplicate ho to sirf count badhta hai)
router.post("/", async (req, res) => {
  try {
    const { service, message, severity = "medium" } = req.body;
    if (!service || !message) {
      return res.status(400).json({ error: "service and message are required" });
    }
    if (!SEVERITIES.includes(severity)) {
      return res.status(400).json({ error: "invalid severity" });
    }

    const since = new Date(Date.now() - DUP_WINDOW_MS);
    const existing = await Alert.findOne({
      service,
      message,
      status: { $in: ["open", "acknowledged"] },
      createdAt: { $gte: since },
    });

    if (existing) {
      existing.count += 1;
      existing.history.push({ event: "duplicate_merged", note: `count is now ${existing.count}` });
      await existing.save();
      return res.status(200).json({ duplicate: true, alert: existing });
    }

    const first = await OnCall.findOne().sort({ order: 1 });
    const alert = await Alert.create({
      service,
      message,
      severity,
      assignedTo: first ? first.name : null,
      history: [{ event: "created", note: `assigned to ${first ? first.name : null}` }],
    });
    res.status(201).json({ duplicate: false, alert });
  } catch (err) {
    res.status(500).json({ error: "server error" });
  }
});

// saare alerts, naye pehle
router.get("/", async (req, res) => {
  try {
    res.json(await Alert.find().sort({ createdAt: -1 }));
  } catch (err) {
    res.status(500).json({ error: "server error" });
  }
});

// acknowledge / resolve
function changeStatus(status) {
  return async (req, res) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ error: "invalid id" });
      }
      const alert = await Alert.findByIdAndUpdate(req.params.id, { status }, { new: true });
      if (!alert) return res.status(404).json({ error: "alert not found" });
      alert.history.push({ event: status, note: status });
      await alert.save();
      res.json(alert);
    } catch (err) {
      res.status(500).json({ error: "server error" });
    }
  };
}

router.patch("/:id/acknowledge", changeStatus("acknowledged"));
router.patch("/:id/resolve", changeStatus("resolved"));

module.exports = router;
