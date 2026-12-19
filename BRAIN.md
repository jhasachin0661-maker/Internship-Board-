# InternshipOS — Project Brain

## Product
Build a polished, frontend-only internship record manager.
The app is a local-first prototype, not a production multi-user service.

## Locked architecture
- React + Vite + TypeScript.
- Tailwind CSS for styling.
- React Router for navigation.
- Zod for shared validation.
- localStorage through a repository adapter only (`LocalRepository`).
- No Express, Node application server, SQL database, Supabase, Firebase, authentication, or remote API in this version.

## Source-of-truth rules
- UI components must never access `localStorage` directly (except theme preference in `ThemeContext`).
- All internship reads/writes go through `InternshipService`.
- `InternshipService` uses `LocalRepository` in v1.
- Keep the service contract transport-agnostic and async.
- Validate on both form submission and service boundary.
- Never hardcode dashboard counts or fake analytics.

## Data rules
- Use the `Internship` type defined in `src/types/internship.ts`.
- Use `crypto.randomUUID()` for IDs where available.
- Use ISO date strings (`YYYY-MM-DD`) and ISO timestamps.
- Store a versioned `localStorage` envelope (`{ version: 1, records: Internship[] }`) under `internshipos:v1:internships`.
- Handle malformed JSON, unavailable storage, and quota errors.
- Never silently replace corrupted user data.

## UX rules
- Every button, menu, filter, and link must work.
- Include loading, empty, no-results, error, and success states.
- Confirm destructive actions.
- Keep forms accessible and preserve values after validation errors.
- Mobile layout is a first-class requirement.
- Use restrained SaaS styling; avoid neon and visual clutter.
- Use text labels alongside status colours.

## Required scripts
- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run test`
