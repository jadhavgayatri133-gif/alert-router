# Alert Router

A small MERN app that routes incident alerts to the right on-call person. It reduces alert noise by merging duplicate alerts and escalates alerts that nobody acknowledges.

## Live demo
alert-router-wheat.vercel.app

The free hosting sleeps when idle, so the first load can be slow and escalation only runs while the server is awake.

## Problem it solves
When a service fails, the same alert can arrive many times and nobody may react. Alert Router merges repeated alerts and escalates unacknowledged ones to the next on-call person.

## Features
- Create alerts through `POST /api/alerts` (service, message, severity)
- Duplicate merging: the same service and message within 10 minutes (while open or acknowledged) only increases the alert count
- Escalation: an open alert that nobody acknowledges moves to the next on-call person. The delay depends on severity (critical 2 min, high 5, medium 5, low 10) and is checked every 30 seconds
- Acknowledge and Resolve actions
- Alert history for every alert (created, duplicate_merged, acknowledged, resolved, escalated)
- React dashboard (Apple-style, light and dark mode) that refreshes every 5 seconds: on-call order, stat cards, search and filters, a test alert form and a live escalation countdown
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

![Alert history](screenshots/history.png)

## AI development experience (Code0)

I used the Code0 VS Code extension for three tasks. My first attempt failed because Code0 searched the whole machine for the project folder and used up the daily free limit of its model. After that I opened the project folder in VS Code and wrote short prompts that name the exact files and tell Code0 not to run commands.

### Task 1: Severity-based escalation
- Prompt: make the escalation delay in server/escalation.js depend on severity (critical 2 min, high 5, medium 5, low 10).
- Result: Code0 added a delay table and a per-alert check. It also claimed it had fixed a bug, but the old code was not buggy (the existing escalation test passed before the change), so I ignored that claim.
- What I checked: I ran the existing tests and added two new tests (a critical alert escalates after 3 minutes, a low alert does not). All tests passed.

### Task 2: Alert history
- Prompt: add a history array to the Alert model and record created, duplicate_merged, acknowledged, resolved and escalated events.
- Result: Code0 edited the model, the routes and the escalation file correctly. For acknowledge and resolve it used the same text for event and note, which is redundant.
- What I checked: I read all three edited files and tested the feature in the dashboard: the History view shows created, duplicate_merged, acknowledged and escalated entries.

### Task 3: Apple-style dashboard
- Prompt: rewrite App.jsx and App.css with an Apple-style design, stat cards, filters, a test alert form, an escalation countdown and a history view.
- Result: the first version did not work. Vite showed a parse error, and when I reviewed the code I found more problems: React was used without an import, the test alert form always sent empty values, the history toggle was missing and App.css contained Tailwind directives although the project does not use Tailwind. Its summary also said it ran no terminal commands, which was not true.
- What I did: I rewrote the component and the CSS (with help from Claude) and tested the page by sending alerts, merging duplicates, acknowledging, resolving, using the filters and watching an alert escalate from Gayatri to Rahul to Priya.

## Other AI help
I also used Claude for setup problems (MongoDB connection string, Atlas IP access list, folder structure), for the first version of the tests, and for fixing the Task 3 bugs. I ran every command myself and I can explain the duplicate merging, the escalation timer, the validation and the tests.



