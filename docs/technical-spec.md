# Technical specification: Campus Escape API

Version 1.0.0 · Developer: Chiara Sentino (`kyarakekz`) · BSCS 3-2 · Group 6

## 1. Purpose and scope

Campus Escape is a timed quiz race through the SorSU Bulan Campus. Hosts prepare question sets, create a game session, and start or close it. Players join with a six-digit code, answer questions, earn points for correct answers, and complete the game by answering the final question correctly. The Library Game Hub reads finished sessions from `GET /results`.

This service is the SE1 backend. It provides account authentication, host question-bank management, session gameplay, health and game metadata, and the Hub results contract. SE2 can add the player-facing web interface.

## 2. Architecture

![Campus Escape API architecture](diagrams/architecture.svg)

![Campus Escape use cases](diagrams/use-case.svg)

![Campus Escape domain classes](diagrams/class.svg)

A request enters Express under `/api/v1`. JSON, security headers, CORS, and the current-user middleware run before route handling. Routes apply role checks and validators, controllers translate HTTP data, services enforce ownership and game rules, and repositories use Sequelize models to read or write PostgreSQL. The shared error handler converts application and database errors to `{ "error": { "code": "...", "message": "..." } }`.

| Layer | Folder | Responsibility | Boundary |
|---|---|---|---|
| Routes | `src/routes` | Maps paths and methods to middleware and controllers. | No database queries or game rules. |
| Validators | `src/validators` | Checks path, query, and body values. | Reject invalid input before service calls. |
| Controllers | `src/controllers` | Reads validated values and writes status/body responses. | No SQL or ownership decisions. |
| Services | `src/services` | Enforces account, question-bank, and session rules. | No HTTP response formatting. |
| Repositories and models | `src/repositories`, `src/models` | Access PostgreSQL tables and relationships through Sequelize. | Database constraints remain authoritative. |

## 3. Data

The schema has eight tables: `users`, `question_sets`, `questions`, `question_choices`, `sessions`, `seats`, `answers`, and `reward_claims`. See [the data dictionary](data-dictionary.md) for column types and descriptions. The ERD shows the relationships.

![Campus Escape database ERD](diagrams/erd.svg)

Important database rules include unique school IDs and emails, one seat per account per session, unique nicknames per session, one answer per seat/question, and foreign keys between question sets, questions, choices, sessions, seats, answers, and rewards. A question set used by a session cannot be deleted.

## 4. Security

| Concern | Implementation |
|---|---|
| Passwords | Stored as bcrypt hashes; the API omits `password_hash` from public account responses. |
| Login | `POST /auth/login` returns a signed HS256 JWT. Protected calls use `Authorization: Bearer <token>`. |
| Roles | `PLAYER`, `HOST`, and `ADMIN` are checked by route middleware. Hosts can access only their own question sets and games. |
| Input | Express validators restrict identifiers, list limits, sort columns, question choices, and uploaded files. |
| Trust boundary | The server reads identity and role from the verified token and correctness from the stored answer key. It does not trust a client-supplied score or completion flag. |
| Browsers | CORS uses the configured `CORS_ORIGINS` list; Helmet adds common HTTP security headers. |
| Library Game Hub | `GET /results` requires the `X-Hub-Key` header. |

## 5. Gameplay and completion

A host creates a session from a question set they own. A player joins while it is waiting. The host starts it; the player retrieves the next unanswered question and submits a choice. Correct answers add 100 points. A player is complete only when the last question in the set is answered correctly. The host closes the game, which records `ended_at`; the Hub then includes the finished game and completed players in `/results`.

![Gameplay sequence](diagrams/sequence.svg)

![Answer and completion activity](diagrams/activity.svg)

The session stores a configured duration. The current API does not automatically close a session when that duration elapses; the host closes it explicitly.

## 6. Quality and operations

The project uses Jest and Supertest for unit and HTTP tests. Run `npm test`; run `npm run test:coverage` to view line coverage. The test setup uses a separate database named with the `_test` suffix. The Postman collection exercises request success and validation/error cases. The course check is `npm run check`; it rebuilds the development database, so use it only when you are ready for that reset.

## 7. Deployment

The Render Blueprint is `render.yaml`. It starts the API with `npm run start:render`, connects to a PostgreSQL database through `DATABASE_URL`, and checks `/api/v1/health`. Local development uses the `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD` variables. `JWT_SECRET`, `CORS_ORIGINS`, and `HUB_API_KEY` must be configured in the service environment. The verified production base URL belongs in the root README after deployment.

## 8. Design decisions

| Decision | Reason | Cost |
|---|---|---|
| JWT identity is reloaded from the database for each request. | Role changes take effect without waiting for token expiry. | Protected requests perform an account lookup. |
| Question sets are owned by the host account. | One host cannot read or edit another host's content. | Shared editing is not available. |
| Completion is recorded only for a correct final answer. | The result has a clear, server-verified finish condition. | A wrong final answer leaves the player incomplete. |
