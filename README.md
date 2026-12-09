# Campus Escape API

Live API: https://campus-escape-kyarakekz.onrender.com/api/v1

Backend API for **Campus Escape**, a timed quiz race through the SorSU Bulan Campus. CS 313 Software Engineering 1, A.Y. 2026–2027.

- Developer: Chiara Sentino (`kyarakekz`), BSCS 3-2
- Group and game concept: Group 6 — Campus Escape

This is my own backend build of my group's game concept. Every commit in this repository was made by me with Git on my own computer or in my own Codespace.

## Tech stack

| Layer | Tool |
|---|---|
| Runtime | Node.js 22 LTS or newer |
| Web framework | Express 5 |
| Database | PostgreSQL 16 or newer |
| ORM and migrations | Sequelize 6 with sequelize-cli |

## Setup

```powershell
git clone https://github.com/kyarakekz/campus-escape-api-v3.git
cd campus-escape-api-v3
npm install
Copy-Item .env.example .env
npm run db:create
npm run db:migrate
npm run db:seed
npm run db:check
npm run dev
```

Set your local PostgreSQL credentials in `.env`. Do not commit `.env`.

## Environment variables

| Key | Local example | Purpose |
|---|---|---|
| `NODE_ENV` | `development` | Selects the runtime configuration. |
| `PORT` | `3001` | HTTP port; the deployment platform supplies its port. |
| `DB_HOST` | `127.0.0.1` | Local PostgreSQL host. |
| `DB_PORT` | `5432` | Local PostgreSQL port. |
| `DB_NAME` | `campus_escape` | Local database name. Tests use a separate `_test` database. |
| `DB_USER` | `postgres` | Local PostgreSQL account. |
| `DB_PASSWORD` | your local password | Local database password; never commit it. |
| `DATABASE_URL` | unset locally | PostgreSQL connection string used by the Render deployment. |
| `JWT_SECRET` | a random secret | Signs account login tokens. |
| `JWT_EXPIRES_IN` | `1h` | Token lifetime. |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated frontend origins allowed by the API. |
| `HUB_API_KEY` | a development-only key | Authorizes the Library Game Hub's `/results` request. |

## API

Local base URL: `http://localhost:3001/api/v1`. OpenAPI JSON is at `/openapi.json`; Swagger UI is at `/docs/`.

Log in using `POST /auth/login`. Send the returned JWT in `Authorization: Bearer <token>`. Registration creates PLAYER accounts. HOST accounts manage their own question sets and game sessions; ADMIN accounts manage user roles.

| Method | Path | Purpose |
|---|---|---|
| POST | `/auth/register` | Create a PLAYER account. |
| POST | `/auth/login` | Log in and receive a JWT. |
| GET | `/auth/me` | Read the signed-in account. |
| GET, PATCH | `/users`, `/users/{id}/role` | ADMIN account listing and role updates. |
| GET, POST | `/question-sets` | List or create the signed-in host's question sets. |
| GET, PUT, DELETE | `/question-sets/{questionSetId}` | Read, update, or delete an owned set. |
| GET, POST | `/question-sets/{questionSetId}/questions` | List or add questions. |
| PATCH, DELETE | `/question-sets/{questionSetId}/questions/{questionId}` | Update or delete a question. |
| PUT | `/question-sets/{questionSetId}/cover` | Upload a PNG/JPEG cover, at most 1 MB. |
| POST | `/sessions` | Create a game session from an owned set. |
| POST | `/sessions/{joinCode}/join`, `/start`, `/close` | Join, start, and close a session. |
| GET, POST | `/sessions/{joinCode}/questions/current`, `/answers` | Retrieve the next question and submit a choice. |
| GET | `/health`, `/game-info` | Health and Library Game Hub metadata. |
| GET | `/results` | Finished games for the Hub; requires `X-Hub-Key`. |

The player completes a game by answering the last question correctly. The host closes the session; automatic expiry based on `duration_sec` is not implemented yet. The Hub result includes player scores, completion status, ranks, and the top-three podium.

## Database tables

`users`, `question_sets`, `questions`, `question_choices`, `sessions`, `seats`, `answers`, and `reward_claims`. Column descriptions and constraints are in [the data dictionary](docs/data-dictionary.md).

## Commands

| Command | Purpose |
|---|---|
| `npm run db:migrate` | Apply pending migrations. |
| `npm run db:migrate:status` | List migration state. |
| `npm run db:seed` | Load seed data. |
| `npm run db:check` | Count rows in each table. |
| `npm run db:reset` | Rebuild the development database and reload seed data. |
| `npm test` | Run Jest and Supertest against the separate `_test` database. |
| `npm run test:coverage` | Run tests with a line-coverage report. |
| `npm run docs:api` | Generate `docs/api-reference.md` from OpenAPI. |
| `npm run docs:dictionary` | Generate `docs/data-dictionary.md` from a reachable database. |
| `npm run check` | Run the course check; it rebuilds the development database from scratch. |

## Demo accounts

Seeded demo account school IDs and credentials are provided in the course materials. Do not use those accounts for real data.

## Deployment


The Render Blueprint is `render.yaml`. It applies migrations, loads idempotent seed data, and starts the API with a PostgreSQL connection URL. The deployed service is https://campus-escape-kyarakekz.onrender.com; its /api/v1/health endpoint reports database: up.
