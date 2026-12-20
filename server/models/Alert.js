const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
  {
    service: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    severity: { type: String, enum: ["low", "medium", "high", "critical"], default: "medium" },
    status: { type: String, enum: ["open", "acknowledged", "resolved"], default: "open" },
    count: { type: Number, default: 1 },
    assignedTo: { type: String, default: null },
    escalationLevel: { type: Number, default: 0 },
    lastAssignedAt: { type: Date, default: Date.now },
    history: [
      {
        event: { type: String },
        note: { type: String },
        at: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Alert", alertSchema);
