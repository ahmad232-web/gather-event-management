# Gather — Event Management Workspace

Gather is an event-operations workspace for managing clients, events, bookings, calendars, and production tasks. Administrators coordinate the full workspace, while workers see the events and tasks assigned to them. The React dashboard talks to an Express REST API backed by MongoDB.

## Features

- **Role-based workspaces:** Admin and worker sign-in, protected API routes, and role-specific navigation and data access.
- **Event operations:** Create and manage events, view event details, and follow preparation work.
- **Clients and bookings:** Keep client records and event bookings together; track booking and payment statuses.
- **Tasks and workers:** Assign workers to tasks and events; workers can view their assignments and mark tasks complete.
- **Dashboards and calendars:** See operational summaries and browse upcoming work in calendar views.
- **Persistent data:** Store application records in MongoDB; authenticate with signed tokens in HTTP-only cookies.

Payment status is informational only: Gather does not process payments. The application does not send email.

## Technology

| Area | Technologies |
|---|---|
| Frontend | React 18, JavaScript/JSX, Vite, React Router, TanStack Query, Axios |
| UI | Tailwind CSS 4, Lucide React, Recharts, FullCalendar |
| Forms | React Hook Form |
| Backend | Node.js, Express 5, Mongoose |
| Authentication | JSON Web Tokens, HTTP-only cookies, bcryptjs |
| Database | MongoDB |

## Repository layout

```text
Backend-API/
  src/
    controllers/        HTTP handlers
    middleware/         Authentication and workspace access checks
    models/             Mongoose models
    routes/             Authentication and resource routes
    services/           User, worker, task, and token helpers
    routes.js           API route composition
    server.js           MongoDB connection and API server
Frontend-App/
  src/
    components/         Shared layout, form, and UI components
    hooks/              API, authentication, and resource hooks
    pages/
      admin/            Admin dashboards and management pages
      worker/           Worker dashboard and assigned-work pages
    router/             Role-aware route configuration
    utils/              Formatting and pagination helpers
  PROJECT_GUIDE.md      Detailed UI, route, and frontend reference
```

## Requirements

- Node.js and npm
- MongoDB (local or hosted)

## Run locally

1. Install the root dependencies:

   ```bash
   npm install
   ```

2. Create a local environment file from the example:

   ```bash
   copy .env.example .env
   ```

   Set `DATABASE_URL` to your MongoDB connection string. Set a unique, strong `JWT_SECRET`, and provide an `ADMIN_EMAIL` and `ADMIN_PASSWORD` for the first administrator account. Keep `.env` private; it is ignored by Git.

3. Start the API from the repository root:

   ```bash
   npm run dev:api
   ```

   The API connects to MongoDB before listening on the port specified by `PORT` (4000 in `.env.example`). If the database cannot be reached, the server reports the startup error and exits.

4. In a second terminal, install the frontend dependencies and start Vite:

   ```bash
   npm install --prefix Frontend-App
   npm run dev --prefix Frontend-App
   ```

   Open the local URL printed by Vite. Its development server proxies `/api` requests to `http://localhost:4000`. To use another API URL, set `VITE_API_URL` in the frontend's environment.

The API is mounted at both `/api` and `/api/v1`. The frontend uses `/api` by default.

## Authentication and access

- Sign in with the configured administrator email and password. The API creates the bootstrap admin account on the first matching login when the account does not already exist.
- Administrators manage clients, workers, events, bookings, tasks, and dashboard data.
- Workers can access their dashboard, assigned events, calendar, and tasks, and can complete their assigned tasks.
- Login, logout, and current-session endpoints are available under `/api/v1/auth` (also `/api/auth`).
- Protected API requests use the HTTP-only authentication cookie; bearer tokens are also accepted by the API.

## API resources

Resource routes are under `/api/v1` (or `/api`) and require authentication:

| Resource | Route | Access |
|---|---|---|
| Clients | `/clients` | Admin |
| Workers | `/workers` | Admin |
| Events | `/events` | Admin; workers can read assigned events |
| Bookings | `/bookings` | Admin |
| Tasks | `/tasks` | Admin; workers can view and complete assigned tasks |
| Dashboard | `/dashboard` | Admin and worker-specific views |

Authentication routes are `POST /auth/login`, `POST /auth/logout`, and `GET /auth/me`.

## Useful commands

Run these from the repository root:

| Command | Purpose |
|---|---|
| `npm run dev:api` | Start the API with Nodemon |
| `npm run start:api` | Start the API without Nodemon |
| `npm run start:frontend` | Start the frontend development server |
| `npm run build --prefix Frontend-App` | Build the frontend for production |
| `npm run lint --prefix Frontend-App` | Lint the frontend |

## Configuration

The root `.env.example` documents the API settings:

| Variable | Description |
|---|---|
| `DATABASE_URL` | MongoDB connection string |
| `PORT` | API listening port |
| `JWT_SECRET` | Secret used to sign authentication tokens |
| `ADMIN_EMAIL` | Email address for the bootstrap administrator |
| `ADMIN_PASSWORD` | Password for the bootstrap administrator |

For production, configure environment variables through the hosting platform, use a managed MongoDB deployment, serve the frontend over HTTPS, and use a strong unique JWT secret. Never commit `.env` or other credentials.

## Notes

- `Frontend-App/PROJECT_GUIDE.md` contains a more detailed frontend and UI reference.
- `Gather_Event_Dashboard_Research_and_React_Guide.pdf` is included as a project research reference.
