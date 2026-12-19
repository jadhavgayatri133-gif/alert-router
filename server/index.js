require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");
const { startEscalation } = require("./escalation");

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    startEscalation();
    app.listen(5000, () => console.log("Server on 5000"));
  })
  .catch((err) => console.error("DB error:", err.message));
