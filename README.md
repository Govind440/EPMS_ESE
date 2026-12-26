# Employee Project Management System (EPMS)

A full-stack, role-based platform for managing employees, projects, and
project delivery — built with a Node.js/Express/MongoDB API and a
React/Redux Toolkit client. Authentication is handled entirely through
HTTP-only cookies, and every route on the server is protected by
role-based access control (Admin / Employee).

## Overview

EPMS gives an organization a single place to manage its people and the
projects they work on:

- Admins provision employee accounts, build out projects, assign teams,
  attach clients, and break work down into milestones, sprints, and
  tasks.
- Employees log in to see only the projects they've been assigned to,
  track progress, and keep their own profile up to date.

## Features

### Authentication & Access Control
- Secure login/logout backed by HTTP-only, `SameSite`-configured cookies
  — no tokens are ever stored in `localStorage` or `sessionStorage`.
- Silent access-token refresh via a rotating refresh token, so a session
  stays alive without repeated logins.
- Two roles — **Admin** and **Employee** — enforced on every protected
  route on both the API and the client.
- A default administrator account is seeded automatically the first
  time the server starts.

### Employee Management (Admin)
- Create, view, search, update, and remove employee accounts.
- Admin-initiated password resets that don't require knowing the
  employee's current password.
- Soft delete: removed employees disappear from listings but the
  underlying record is retained.
- Employees can update their own contact number from their profile;
  name and email changes are restricted to admins.

### Project Management
- Create projects with an industry, service line, project type,
  description, timeline, point of contact, and project manager.
- Assign one or more employees to a project's team.
- Optional client assignment (name, email, company) per project.
- Filter, sort, and paginate the project list by stage, status,
  priority, and free-text search.
- Employees see a personalized project list scoped to what they've
  been assigned to; admins see everything.
- Track and update progress, with the project's stage advancing
  automatically as progress changes.

### Planning: Milestones, Sprints & Tasks
- Each project has its own planning board with a
  Milestone → Sprint → Task hierarchy.
- Create milestones and sprints, then break sprint work into tasks with
  a priority, status, due date, and assignee.
- A dedicated task overview panel shows full task detail, including
  who it's assigned to and when it was created.

### Dashboards
- Admins see organization-wide stats: total projects, total employees,
  and a breakdown of projects by stage.
- Employees see a personalized summary scoped to the projects they're
  assigned to.

### User Experience
- Responsive layout with a collapsible sidebar drawer on mobile and a
  persistent navigation rail on larger screens.
- Consistent modal-based workflows for creating and editing employees,
  projects, and planning items.

## Tech Stack

**Backend**
- Node.js, Express.js
- MongoDB with Mongoose
- JWT-based authentication over HTTP-only cookies
- Zod for request validation
- bcrypt-based password hashing

**Frontend**
- React with Vite
- Redux Toolkit for state management
- React Router for navigation
- Tailwind CSS
- Axios for API communication

## Project Structure

```
EPMS/
├── backend/                    Express + MongoDB API (see backend/README.md)
│   └── src/
│       ├── config/             Environment configuration
│       ├── database/           Mongoose connection
│       ├── middleware/         Auth, RBAC, validation, error handling
│       ├── modules/            auth, user, employee, project, dashboard
│       ├── routes/             Route composition
│       └── seed/                Default admin seeding
├── frontend/                   React + Redux Toolkit client
│   └── src/
│       ├── api/                Axios API layer
│       ├── services/           Business-facing service functions
│       ├── hooks/               Data-fetching and mutation hooks
│       ├── store/               Redux store and slices
│       ├── components/         Shared UI and modals
│       └── pages/               Route-level pages
└── EPMS.postman_collection.json
```

## Getting Started

### Prerequisites
- Node.js 18 or later
- A running MongoDB instance (local or hosted, e.g. MongoDB Atlas)

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env    # set MONGODB_URI and strong JWT secrets
npm run dev
```

The API starts on `http://localhost:5002` with all routes served under
`/api`. On first boot, a default administrator account is created
automatically using the credentials in `.env`
(`admin@company.com` / `Admin@123` unless overridden).

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env    # VITE_API_URL=http://localhost:5002/api
npm run dev
```

The client starts on `http://localhost:5173`.

### 3. First Login

Log in with the seeded administrator account, then use the **Team**
page to create employee accounts — employees are provisioned by
admins and do not self-register.

### 4. API Testing

Import `EPMS.postman_collection.json` into Postman to exercise the API
directly. Log in first so Postman's cookie jar picks up the session
cookies for the remainder of the collection.

## Default Configuration

| Item                  | Value                            |
|------------------------|-----------------------------------|
| Backend URL            | `http://localhost:5002`           |
| Backend base path      | `/api`                            |
| Frontend URL           | `http://localhost:5173`           |
| Frontend API base URL  | `http://localhost:5002/api`       |
| Seeded admin           | `admin@company.com` / `Admin@123` |

## Documentation

For the full API reference, authentication model, and backend
architecture, see [`backend/README.md`](backend/README.md).

## Documentation

For the frontend architecture, component structure, routing, state management, and UI implementation details, see [`frontend/README.md`](frontend/README.md).