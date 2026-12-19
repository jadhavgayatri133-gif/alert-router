require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const OnCall = require("./models/OnCall");
const { startEscalation } = require("./escalation");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/alerts", require("./routes/alerts"));
app.get("/api/oncall", async (req, res) => {
  res.json(await OnCall.find().sort({ order: 1 }));
});

// galat JSON body jaisi errors ke liye
app.use((err, req, res, next) => {
  res.status(400).json({ error: "bad request" });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    startEscalation();
    app.listen(5000, () => console.log("Server on 5000"));
  })
  .catch((err) => console.error("DB error:", err.message));
