require("dotenv").config();
const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../app");
const Alert = require("../models/Alert");
const OnCall = require("../models/OnCall");
const { runEscalation } = require("../escalation");

jest.setTimeout(30000);

// separate test database, so real data is never touched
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

// same alert twice within 10 minutes: one document, count becomes 2
test("duplicate alert increases count instead of creating a new alert", async () => {
  const body = { service: "payment", message: "DB timeout", severity: "high" };
  const first = await request(app).post("/api/alerts").send(body);
  const second = await request(app).post("/api/alerts").send(body);

  expect(first.status).toBe(201);
  expect(second.status).toBe(200);
  expect(second.body.duplicate).toBe(true);
  expect(second.body.alert.count).toBe(2);
  expect(await Alert.countDocuments()).toBe(1);
});

// missing message must be rejected
test("returns 400 when message is missing", async () => {
  const res = await request(app).post("/api/alerts").send({ service: "payment" });
  expect(res.status).toBe(400);
});

// open alert older than 5 minutes moves to the next on-call person
test("escalates an unacknowledged alert to the next person", async () => {
  await Alert.create({
    service: "payment",
    message: "DB timeout",
    assignedTo: "Gayatri",
    lastAssignedAt: new Date(Date.now() - 6 * 60 * 1000),
  });

  await runEscalation();

  const alert = await Alert.findOne();
  expect(alert.assignedTo).toBe("Rahul");
  expect(alert.escalationLevel).toBe(1);
});
