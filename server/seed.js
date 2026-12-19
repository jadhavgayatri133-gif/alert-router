require("dotenv").config();
const mongoose = require("mongoose");
const OnCall = require("./models/OnCall");

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await OnCall.deleteMany();
  await OnCall.insertMany([
    { name: "Gayatri", order: 0 },
    { name: "Rahul", order: 1 },
    { name: "Priya", order: 2 },
  ]);
  console.log("Seeded");
  process.exit();
})();
