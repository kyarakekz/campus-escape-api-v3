# Changelog

Notable project changes, newest first.

## Unreleased · M3–M6: gameplay, testing, API docs, portfolio

- Added host and player game-session routes for create, join, start, question delivery, answer submission, and close.
- Added server-side answer correctness, ordered question progress, score updates, final-question completion, and Hub result coverage.
- Added Jest and Supertest setup using a separate `_test` database, plus unit and integration tests. Local execution still needs a reachable PostgreSQL service.
- Added an OpenAPI 3.0.3 specification with 24 documented operations and generated `docs/api-reference.md`.
- Completed the five portfolio documents, data dictionary, and six SVG diagrams.
- Prepared Render configuration for PostgreSQL URL connections, migrations, seed data, and the API health check. The service has not been deployed yet.

## 1.0.0 · M1–M2: accounts and question bank

- Added account registration, login, JWT authentication, and role-based access.
- Added host-owned question-set and question operations, pagination, and cover-image validation and upload.
- Added migrations, seed data, and the Library Game Hub health, game-info, and results endpoints.
