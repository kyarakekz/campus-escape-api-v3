# Development journey: [campus escape] API

Student: [chiara sentino] · Section: [3-2] · Group: [group 6]

One entry per milestone, written the week you did it. Newest at the bottom.

## M1 · Accounts, passwords and tokens
- Dates worked: [Nov 17, 2026] · Time spent: [Approx. 5 hours]
- Goal: [Set up the Weeks 12–18 kit and prepare for M1 Accounts.]
- What I built: [Installed the kit and configured the account model and migration.]
- Evidence: [https://github.com/kyarakekz/campus-escape-api-v3/pull/3 · d3f7a88 · 209b2c4
 · d3f7a88]
- Problem I hit: [My existing migration defined password_hash as required and 255 characters, while the module specified a nullable 60-character field.]
- How I solved it: [I checked the migration status, then added and applied a follow-up migration to change the existing column.]
- Decision I made and why: [I kept the applied migration history and changed the column in a new migration. This adds one more migration to maintain.]
- Changes to my design set: [The password hash is now nullable and 60 characters; update the data dictionary/design documents to match.]
- What I would explain to a classmate: [The model tells the app about the table, The migration changes the actual table, they should describe the same thing]
- Ai tool/s used: [l used chatgpt to review the course materials, troubleshoot setup, draft code]
https://github.com/kyarakekz/campus-escape-api-v3/pull/3 · d3f7a88 · 209b2c4

## M2 · The question banky
- Dates worked: Oct 29–31, 2026 · Time spent: [Approx. 5-6h per day]
- Goal: Build the host’s question-bank features.
- What I built: Added question-set and question models, migrations, host-owned CRUD routes, validation, pagination and sorting, cover-image upload, and Postman requests.
- Evidence: Commits 375bcb5, 3e48fde, 1acb8cb, e4760f6, 38fe65b, a2ca647.
- Problem I hit: Some Postman requests returned authorization or not-found errors when the token or question-set ID was wrong.
- How I solved it: I checked the login token, base URL, and that the question set belonged to the signed-in host.
- Decision I made and why: I put question operations under the question-set route so the server can check ownership through the parent set.
- Changes to my design set: Added question and choice data linked to question sets; choices use a question ID and choice index.
- What I would explain to a classmate: A host can only manage questions in their own set; validation checks the request before it reaches the controller.
- AI tools used: ChatGPT/Codex helped troubleshoot requests and explain or review parts of the implementation.

## M3 · Gameplay
- Dates worked: Dec 9–10, 2026 · Time spent: [Approx. 7-8h]
- Goal: Let a host run a game and players complete it.
- What I built: Added session creation, joining, start/close, current-question delivery, answer submission, scoring, and completion flow.
- Evidence: src/routes/session.routes.js, src/services/session.service.js, tests/api/sessions.api.test.js; the final check reported a completed game in Hub results.
- Problem I hit: A game would not count as completed unless a player finished the final question before the host closed the session.
- How I solved it: I ran the full host/player flow and checked that the completed player appeared in the results.
- Decision I made and why: The server determines answer correctness and completion so clients cannot decide their own scores.
- Changes to my design set: Added the session, seat, answer, and reward-claim relationships.
- What I would explain to a classmate: A seat connects a player to a session, and answers connect that seat to selected question choices.
- AI tools used: ChatGPT/Codex helped explain errors and review parts of the flow.

## M4 · Automated tests and server preparation
- Dates worked: Dec 9–10, 2026 · Time spent: [4 hours]
- Goal: Check the API automatically and prepare it to run on a server.
- What I built: Set up Jest and Supertest tests for the API and services, using a separate test database.
- Evidence: tests/; npm test -- --verbose reported 6 suites and 46 tests passing.
- Problem I hit: Initial test runs had failures related to account credentials and database setup.
- How I solved it: I reviewed the failure output, adjusted the test setup, and reran the tests until they passed.
- Decision I made and why: I kept tests on a separate database so test data does not mix with development data.
- Changes to my design set: Added tests for account, question-bank, gameplay, documentation, CORS, and results behavior.
- What I would explain to a classmate: Supertest sends HTTP requests to the app in tests; Jest checks whether the responses and rules are correct.
- AI tools used: ChatGPT/Codex helped troubleshoot failures and explain the test setup.

## M5 · API documentation and deployment
- Dates worked: Dec 9–10, 2026 · Time spent: [5-7 hours]
- Goal: Document the API and deploy it with a working database connection.
- What I built: Added an OpenAPI specification and deployed the API on Render with a PostgreSQL connection.
- Evidence: src/docs/openapi.yaml; Render health URL: https://campus-escape-kyarakekz.onrender.com/api/v1/health; deployment commits 3bbf10a, cae2720, 3b1d75f, ae3237d, b0d2148.
- Problem I hit: Render initially failed because of its start command and database connection settings.
- How I solved it: I configured the Render start script and updated the app to use Render’s DATABASE_URL. The health endpoint then reported the database as up.
- Decision I made and why: I used DATABASE_URL in production and separate database settings for local development.
- Changes to my design set: Documented the API operations and deployment configuration.
- What I would explain to a classmate: The health endpoint confirms the app can reach its database; production secrets should be set in Render’s environment settings.
- AI tools used: ChatGPT/Codex helped troubleshoot deployment errors and review documentation.

## M6 · The SE1 portfolio and the release
- Dates worked: Dec 9–10, 2026 · Time spent: [Approx. 4 hours]
- Goal: Prepare the project documents and diagrams for review.
- What I built: Added the technical specification, user guide, SE2 handoff, API reference, data dictionary, and six diagrams.
- Evidence: docs/technical-spec.md, docs/user-guide.md, docs/se2-handoff.md, docs/api-reference.md, docs/data-dictionary.md, docs/diagrams/.
- Problem I hit: Some diagram relationships and documentation details did not match the database and routes.
- How I solved it: I compared the diagrams and API descriptions with the migrations and route files, then corrected them.
- Decision I made and why: I used the source schema and routes as the reference so the portfolio describes the actual API.
- Changes to my design set: Updated the ERD, class diagram, architecture diagram, and API documentation.
- What I would explain to a classmate: The ERD shows stored tables and keys; the class diagram shows domain objects; the architecture diagram shows how a request travels through the app.
- AI tools used: ChatGPT/Codex helped draft and revise documentation and diagrams; I checked them against the project files.

## M7 · The Test Report
- Dates worked: Dec 10, 2026 · Time spent: [1-2 hours]
- Goal: Record the final verification results and prepare the required report.
- What I built: Recorded the test and deployment results in docs/test-report.md.
- Evidence: npm test -- --verbose reported 46 tests passing; npm run check reported 55 passed and 0 failed; the live health endpoint reported database: up.
- Problem I hit: Earlier runs had failures, so I needed a final run after the fixes.
- How I solved it: I ran the project check again and recorded the passing result.
- Decision I made and why: I reported the counts shown by the commands rather than estimating them.
- Changes to my design set: Added the final test and live-health evidence to the report.
- What I would explain to a classmate: npm test runs the Jest suite; npm run check runs the broader course checks and resets the development database.
- AI tools used: ChatGPT/Codex helped organize and review the report. I ran the checks myself.