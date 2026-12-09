# SE2 handoff: Campus Escape frontend

This backend exposes account, host content, gameplay, and Library Game Hub endpoints. The production base URL will be recorded as `Live API` in the root README once the Render deployment is live. Local development uses `http://localhost:3001/api/v1`.

## Integration details

| Topic | Guidance |
|---|---|
| API docs | `GET /openapi.json` returns the OpenAPI 3 document; Swagger UI is at `/docs/`. |
| Authentication | Call `POST /auth/login`; store the returned JWT in the frontend's protected storage and send it as `Authorization: Bearer <token>`. Do not put it in a URL. |
| Roles | PLAYER joins and answers games. HOST manages owned question sets and sessions. ADMIN manages user roles. |
| CORS | Add the frontend's exact origin to `CORS_ORIGINS` in the API deployment. Do not use `*` for credentialed or authenticated flows. |
| Game lifecycle | Host creates and starts a session; players join with its six-digit code, request questions, and submit choices; host closes the session. |
| Results | The Library Game Hub calls `GET /results` with `X-Hub-Key`; the browser frontend should not receive that key. |
| Error handling | Read `error.code` and `error.message`; show validation details from `error.details` when present. A `401` requires a new login; `403` means the account lacks access. |

## Suggested frontend screens

| Screen | Endpoints |
|---|---|
| Account registration and login | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Host question-bank editor | `GET/POST /question-sets`, `GET/PUT/DELETE /question-sets/{questionSetId}`, question and cover endpoints |
| Host waiting room | `POST /sessions`, `POST /sessions/{joinCode}/start`, `POST /sessions/{joinCode}/close` |
| Player game | `POST /sessions/{joinCode}/join`, `GET /sessions/{joinCode}/questions/current`, `POST /sessions/{joinCode}/answers` |
| Hub results | Server-side Hub integration only: `GET /results` with `X-Hub-Key` |

## Backend limits and follow-up

The host closes a session explicitly; `duration_sec` is stored but is not currently enforced by an automatic timer. The API also does not yet expose reward-claim or room-swap gameplay endpoints. Keep those rules on the server if they are added in SE2, and update the API reference and diagrams with the implementation.

Question-set and question responses are paginated as `{ "data": [...], "meta": { "page", "limit", "total", "pages" } }`. The server verifies ownership and answer correctness; the frontend must not calculate or submit final score or completion state.
