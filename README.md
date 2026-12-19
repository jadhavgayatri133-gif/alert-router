# Alert Router

A small MERN app that routes incident alerts to the right on-call person. It reduces alert noise by merging duplicate alerts and escalates alerts that nobody acknowledges.

## Problem it solves
When a service fails, the same alert can arrive many times and nobody may react. Alert Router merges repeated alerts and escalates unacknowledged ones to the next on-call person.

## Features
- Create alerts through `POST /api/alerts` (service, message, severity)
- Duplicate merging: the same service and message within 10 minutes (while open or acknowledged) only increases the alert count
- Escalation: an open alert not acknowledged for 5 minutes moves to the next on-call person (checked every 30 seconds)
- Acknowledge and Resolve actions
- React dashboard that refreshes every 5 seconds and shows the on-call order
- Validation (400 for missing or invalid fields, 404 for unknown alert) and error handling

## Technologies
MongoDB (Atlas), Express.js, React (Vite), Node.js, Mongoose, Jest and Supertest

## Architecture
- client/ : React dashboard
- server/app.js : Express app, routes and error handler
- server/routes/alerts.js : alert API and duplicate logic
- server/escalation.js : escalation checker (setInterval)
- server/models/ : Alert and OnCall Mongoose models
- server/seed.js : adds the on-call team
- server/tests/ : API and escalation tests

## Setup
1. Clone the repository.
2. In `server/`, run `npm install` and create a `.env` file with `MONGO_URI=your_mongodb_connection_string`.
3. Run `node seed.js` once to add the on-call team.
4. In `client/`, run `npm install`.

## Run
- Backend: in `server/` run `node index.js` (runs on port 5000)
- Frontend: in `client/` run `npm run dev` and open http://localhost:5173
- Tests: in `server/` run `npm test`

## API
- POST /api/alerts : create an alert (or merge a duplicate)
- GET /api/alerts : list alerts
- PATCH /api/alerts/:id/acknowledge
- PATCH /api/alerts/:id/resolve
- GET /api/oncall : on-call order

## Screenshots
![Dashboard](screenshots/dashboard.png)

![Duplicate alert](screenshots/duplicate.png)

![Validation error](screenshots/validation.png)

![Passing tests](screenshots/tests.png)

![Escalation](screenshots/escalation.png)

## AI development experience (Code0)
Write here, in your own words, how you used Code0 and 3-5 specific tasks, for each: what you asked, what it produced, and what you checked or changed.

