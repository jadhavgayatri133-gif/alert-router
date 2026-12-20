require("dotenv").config();
const mongoose = require("mongoose");
const Alert = require("../models/Alert");
const OnCall = require("../models/OnCall");
const { runEscalation } = require("../escalation");

jest.setTimeout(30000);

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI, { dbName: "alertrouter_test" });
});

beforeEach(async () => {
  await Alert.deleteMany();
  await OnCall.deleteMany();
  await OnCall.insertMany([
    { name: "Gayatri", order: 0 },
    { name: "Rahul", order: 1 },
    { name: "Priya", order: 2 },
  ]);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

const threeMinutesAgo = () => new Date(Date.now() - 3 * 60 * 1000);

// critical waits only 2 minutes, so a 3 minute old alert must escalate
test("critical alert escalates after 3 minutes", async () => {
  await Alert.create({
    service: "payment", message: "down", severity: "critical",
    assignedTo: "Gayatri", lastAssignedAt: threeMinutesAgo(),
  });
  await runEscalation();
  expect((await Alert.findOne()).assignedTo).toBe("Rahul");
});

// low waits 10 minutes, so a 3 minute old alert must stay with the same person
test("low alert does not escalate after 3 minutes", async () => {
  await Alert.create({
    service: "payment", message: "slow", severity: "low",
    assignedTo: "Gayatri", lastAssignedAt: threeMinutesAgo(),
  });
  await runEscalation();
  expect((await Alert.findOne()).assignedTo).toBe("Gayatri");
});
