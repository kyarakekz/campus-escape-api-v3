# User guide: Campus Escape API

The API base path is `/api/v1`. During local development, the base URL is `http://localhost:3001/api/v1`. The OpenAPI document is at `/openapi.json`, and Swagger UI is at `/docs/`.

## Players

1. Create an account with `POST /auth/register`, providing `school_id`, `full_name`, `email`, and a password of at least eight characters containing a letter and a number.
2. Log in with `POST /auth/login`. Keep the returned token private and send it as `Authorization: Bearer <token>` on protected requests.
3. Ask the host for the six-digit join code. Call `POST /sessions/{joinCode}/join` with a nickname while the game is waiting.
4. After the host starts the session, call `GET /sessions/{joinCode}/questions/current` and submit the selected `question_id` and `choice_index` to `POST /sessions/{joinCode}/answers`.
5. A correct answer earns points. The player completes the game by answering the last question correctly; the host then closes the session.

If a request returns `401`, log in again and use the new bearer token. A `403` means the signed-in account does not have permission for that action.

## Hosts

1. Log in with a HOST account and use the returned JWT.
2. Prepare a question set with `POST /question-sets`; add questions through `POST /question-sets/{questionSetId}/questions`.
3. Create a session with `POST /sessions` and the owned `question_set_id`. Share the returned `join_code` with players.
4. Start the session with `POST /sessions/{joinCode}/start`. After play, close it with `POST /sessions/{joinCode}/close`.
5. A set referenced by a session cannot be deleted, and question content is locked while its set is in use.

Hosts can list, retrieve, update, and delete their own question sets. They can also upload a PNG or JPEG cover image up to 1 MB.

## Admins

An ADMIN can list user accounts with `GET /users` and change an account role with `PATCH /users/{id}/role`. An admin cannot change their own role. The first admin on a fresh deployment is created with `scripts/create-admin.js` using deployment environment variables.

## Library Game Hub

The Hub calls `GET /results` with the `X-Hub-Key` header. An optional `since` query parameter filters to sessions that ended after the supplied date and time. The response lists finished games, player completion state, scores, ranks, and the top-three podium.

## Errors

Errors use `{ "error": { "code": "...", "message": "..." } }`. Validation errors may include a `details` array. Common statuses are `400` for invalid input, `401` for missing or invalid authentication, `403` for a role or ownership restriction, `404` for a missing resource, `409` for a state or database conflict, and `413` for an oversized cover image.
