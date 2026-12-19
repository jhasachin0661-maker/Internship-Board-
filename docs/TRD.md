# TRD.md — Technical Requirements Document

## 1. High-Level Architecture
`React UI -> InternshipService (async API-like contract) -> LocalRepository (localStorage adapter) -> Browser localStorage`

UI components never read or write `internshipos:v1:internships` directly.

## 2. Storage & Envelope
- **Key**: `internshipos:v1:internships`
- **Envelope**: `{ "version": 1, "records": Internship[] }`
- Corrupted JSON or invalid schema throws `CorruptedStorageError` without overwriting data.

## 3. Service Contract (`InternshipService`)
- `list({ page, limit, q, status, sortBy, order })`
- `getById(id)`
- `create(input)`
- `update(id, patch)`
- `remove(id)`
- `getDashboardSummary()`
- `seedDemoData()` / `clearAll()` / `importRecords(jsonText)`

## 4. Error Codes
- `VALIDATION_ERROR` (400 analogue)
- `NOT_FOUND` (404 analogue)
- `CONFLICT` (409 analogue)
- `STORAGE_ERROR` (500 analogue)
- `CORRUPTED_STORAGE` (500 analogue)
- `UNKNOWN_ERROR` (500 analogue)
