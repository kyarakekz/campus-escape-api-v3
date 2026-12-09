# API reference: Campus Escape API 1.0.0

Generated from `src/docs/openapi.yaml` by `npm run docs:api`. Base URL: `/api/v1`. Try every endpoint in Swagger UI at `/api/v1/docs/`.

Every error answers `{ "error": { "code": "...", "message": "..." } }`. "Login" means the header `Authorization: Bearer <token>`.

## Hub

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/health` | Check API and database health | nothing | 200, 503 |
| GET | `/game-info` | Get the game information shown in the Library Game Hub | nothing | 200 |
| GET | `/results` | List finished games and player results for the Hub | X-Hub-Key | 200, 400, 401 |

## Accounts

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/auth/register` | Register a PLAYER account | nothing | 201, 400, 409 |
| POST | `/auth/login` | Exchange school ID and password for a JWT | nothing | 200, 400, 401 |
| GET | `/auth/me` | Get the account represented by the bearer token | login | 200, 401 |

## Users

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/users` | List user accounts (ADMIN only) | login | 200, 401, 403 |
| PATCH | `/users/{id}/role` | Change a user's role (ADMIN only) | login | 200, 400, 401, 403, 404 |

## Question sets

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/question-sets` | List the signed-in host's question sets | login | 200, 400, 401, 403 |
| POST | `/question-sets` | Create a question set for the signed-in host | login | 201, 400, 401 |
| GET | `/question-sets/{questionSetId}` | Get one question set owned by the signed-in host | login | 200, 400, 401, 403, 404 |
| PUT | `/question-sets/{questionSetId}` | Replace a host-owned question set's editable fields | login | 200, 400, 401, 403, 404 |
| PUT | `/question-sets/{questionSetId}/cover` | Upload a PNG or JPEG cover image of at most 1 MB | login | 200, 400, 401, 403, 404, 413 |

## Questions

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| DELETE | `/question-sets/{questionSetId}` | Delete a question set owned by the signed-in host | login | 204, 400, 401, 403, 404, 409 |
| GET | `/question-sets/{questionSetId}/questions` | List questions in a host-owned question set | login | 200, 400, 401, 403, 404 |
| POST | `/question-sets/{questionSetId}/questions` | Add a question with choices to a host-owned question set | login | 201, 400, 401, 403, 404, 409 |
| PATCH | `/question-sets/{questionSetId}/questions/{questionId}` | Update a question and optionally replace its choices | login | 200, 400, 401, 403, 404, 409 |
| DELETE | `/question-sets/{questionSetId}/questions/{questionId}` | Delete a question from a host-owned question set | login | 204, 400, 401, 403, 404, 409 |

## Gameplay

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/sessions` | Create a waiting game session from a host-owned question set | login | 201, 400, 401, 403 |
| POST | `/sessions/{joinCode}/join` | Join a waiting game with a nickname | login | 201, 400, 401, 403, 404, 409 |
| POST | `/sessions/{joinCode}/start` | Start a waiting game owned by the signed-in host | login | 200, 401, 403, 404, 409 |
| GET | `/sessions/{joinCode}/questions/current` | Get the next unanswered question without revealing its answer | login | 200, 401, 403, 404, 409 |
| POST | `/sessions/{joinCode}/answers` | Submit a choice for a question in a playing game | login | 201, 400, 401, 403, 404, 409 |
| POST | `/sessions/{joinCode}/close` | End a game owned by the signed-in host | login | 200, 401, 403, 404, 409 |

