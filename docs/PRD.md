# PRD.md — Product Requirements Document

## 1. Product Vision
InternshipOS is a lightweight, local-first internship record manager for students who want a clear, reliable view of opportunities, application progress, and key dates.

## 2. Target Users
- **Primary**: Student managing multiple internship opportunities or applications.
- **Secondary**: Student reviewing past internship experiences and maintaining a personal record.
- **Out of Scope (v1)**: Recruiters, placement officers, teams, authentication, cloud sync, or live server-side REST APIs.

## 3. Core Requirements (P0 & P1)
- **P0**: Dashboard summary cards, list & detail views, create/edit/delete with confirmation, search/filter/sort/pagination, Zod form & service validation, localStorage persistence.
- **P1**: CSV export, JSON backup/import, dark mode toggle, seed/reset demo data.

## 4. Acceptance Criteria
- Required fields (`companyName`, `roleTitle`, `status`) are validated before saving; invalid values show field-level messages.
- Successful create assigns a unique ID (`crypto.randomUUID()`) and ISO timestamps.
- Missing record returns `NOT_FOUND` and displays a helpful empty/not-found screen.
- Pagination metadata accurately reflects filtered result count, page, and page size.
- Delete requires explicit confirmation naming the company and role.
- Refreshing the browser preserves all valid saved records.
