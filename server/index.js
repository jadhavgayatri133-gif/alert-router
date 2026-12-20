require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");
const { startEscalation } = require("./escalation");

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    startEscalation();
    const PORT = process.env.PORT || 5000; app.listen(PORT, () => console.log("Server on " + PORT));
  })
  .catch((err) => console.error("DB error:", err.message));



