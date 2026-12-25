# To-Do List

A mobile-first task planner built with the MERN stack. Tasks are grouped into Monday to Sunday weeks, with open and completed counts for each week.

**Live app:** https://rishab-weekly-todo.netlify.app

## Features

- Create, view, edit and delete tasks: title, date and start time are required; description, end time and priority are optional
- Swipe a task left (or tap the bin) and tap **Delete**
- Mark tasks as completed or in progress, with counts and progress updating straight away
- Week cards on the home screen that expand to show that week's tasks
- Search by keyword in the title or description
- Onboarding, home, new task and search screens based on the Figma design, responsive from 320px to desktop

## Run it locally

Needs Node 20.19 or newer.

```bash
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173. If `MONGODB_URI` is empty, the API uses a temporary in-memory MongoDB, so the app runs without any setup but tasks are lost on restart.

```bash
npm test        # API and date tests, against an in-memory MongoDB
npm run build   # production build in client/dist
```

## Structure

```
client/               React + Vite + Tailwind
server/               Express app, Mongoose model, validation
netlify/functions/    wraps the same Express app as a Netlify Function
shared/dates.js       week calculations used by both sides
tests/
```

## API

Every task request needs an `X-Client-Id` header containing a UUID.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/weeks` | Open and completed counts per week |
| GET | `/api/tasks?week=2026-12-21` | Tasks in the week containing that date |
| GET | `/api/tasks?q=rent` | Keyword search |
| GET | `/api/tasks/:id` | One task |
| POST | `/api/tasks` | Create |
| PATCH | `/api/tasks/:id` | Update any fields, including `status` |
| DELETE | `/api/tasks/:id` | Delete |

Validation errors return `400` with a message for each field.

## Decisions

- **No login.** The brief doesn't ask for one. Each browser generates a random id and only sees its own tasks, so people trying the live site don't edit each other's lists. This is separation, not real authentication.
- **Dates are stored as text** (`YYYY-MM-DD`, `HH:mm`). A task at 9:00 on the 14th stays there whatever the server's timezone.
- **`weekStart` is saved on each task**, so weekly counts are one indexed query.
- **Differences from the Figma:** the calendar strip runs Monday to Sunday as the brief requires. Priority, task times and the week cards were added because the brief needs them.

## Deploy to Netlify

1. Import the repository in Netlify. Build settings come from `netlify.toml`.
2. Add `MONGODB_URI` under environment variables.
3. In MongoDB Atlas, allow access from anywhere (`0.0.0.0/0`), because Netlify Functions have no fixed IP address.
4. Deploy, then check `/api/health` returns `{"ok":true}`.

## AI assistance

I used Claude as an AI assistant while building this project. I reviewed the code, fixed issues and made the final decisions.
