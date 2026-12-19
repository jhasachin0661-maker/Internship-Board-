# InternshipOS — Internship Management Platform

A polished, frontend-only internship opportunity and application tracker with local persistence (`localStorage`) and a migration-ready async REST service boundary.

> **Important Scope & Honesty Notice:** This is a **frontend-only prototype** with a simulated REST service contract (`InternshipService` + `LocalRepository`) backed by browser `localStorage`. It does **not** include a live Node/Express server, server-side validation, multi-user authentication, or a remote database.

## Features

- **Dashboard (`/dashboard`)**: Live metrics (Total Tracked, Applied, Interviews, Offers) derived directly from saved records, pipeline status distribution bar, upcoming deadlines with urgency indicators, and recently updated records.
- **Internships List (`/internships`)**: Case-insensitive search across company, role, and location; status filtering; allow-listed sorting (`updatedAt`, `deadline`, `applicationDate`, `companyName`, `roleTitle`, `status`); pagination (`1–50` per page); desktop table + responsive mobile cards; CSV export.
- **Create & Edit (`/internships/new`, `/internships/:id/edit`)**: Grouped form (Opportunity, Application, Notes & Contact), shared Zod validation, inline field-level errors with auto-focus on first invalid field, and confirmation guard when deadline precedes application date.
- **Detail View (`/internships/:id`)**: Full record inspection with breadcrumbs, status badge, stipend formatting, safe external job link, contact info, notes, and delete confirmation dialog.
- **Settings (`/settings`)**: Load/reset 10 realistic fictional demo records, export JSON/CSV, import JSON backups, clear local data with confirmation, and light/dark theme toggle.
- **Resilient Storage**: Versioned `localStorage` envelope (`{ version: 1, records }`) under `internshipos:v1:internships`. Corrupted JSON or invalid shapes are never silently overwritten—a recoverable error banner lets the user restore demo data or clear storage explicitly.

## Tech Stack

- **UI**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4
- **Routing**: React Router v7
- **Validation**: Zod
- **Icons**: Lucide React
- **Testing**: Vitest + React Testing Library

## Setup Commands

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Run automated tests
npm run test

# 4. Create production build
npm run build

# 5. Preview production build
npm run preview
```

## Architecture

```text
React UI (Pages + Components)
  └── InternshipService (async REST-like contract: list, getById, create, update, remove)
        └── LocalRepository (localStorage adapter with versioned envelope)
              └── Browser localStorage (key: internshipos:v1:internships)
```

To migrate to a real backend later, replace `LocalRepository` with an `HttpRepository` calling:
- `GET /api/internships?page=1&limit=10`
- `GET /api/internships/:id`
- `POST /api/internships`
- `PATCH /api/internships/:id`
- `DELETE /api/internships/:id`

## Demo Walkthrough

1. Open `/dashboard` — on first visit, click **Load Demo Data** (or **Add Internship**).
2. Navigate to `/internships` — test search, status filter, sort, and pagination.
3. Click **Add Internship** — submit with blank required fields to verify inline validation, then save a valid record.
4. Open the created record's detail view, edit its status, and refresh the browser to verify `localStorage` persistence.
5. Delete a record via the confirmation dialog and verify dashboard counts update immediately.
