const mongoose = require("mongoose");

const onCallSchema = new mongoose.Schema({
  name: { type: String, required: true },
  order: { type: Number, required: true },
});

module.exports = mongoose.model("OnCall", onCallSchema);
