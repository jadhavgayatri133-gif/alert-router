const express = require("express");
const cors = require("cors");
const OnCall = require("./models/OnCall");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/alerts", require("./routes/alerts"));
app.get("/api/oncall", async (req, res) => {
  res.json(await OnCall.find().sort({ order: 1 }));
});

app.use((err, req, res, next) => {
  res.status(400).json({ error: "bad request" });
});

module.exports = app;
