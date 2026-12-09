# Campus Escape data dictionary

This dictionary describes the eight PostgreSQL tables created by the migrations in this repository. Identifiers use `BIGINT` so the API serializes them as strings in JSON where needed. Database constraints remain the final guard against duplicate identities and broken relationships.

## `users`

Stores account identity, role, and the bcrypt password hash used for login. The API never returns `password_hash`.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `user_id` | BIGINT | no | auto number | primary key | Internal account identifier. |
| `full_name` | VARCHAR(120) | no | — | — | Name displayed for the account. |
| `role` | VARCHAR(20) | no | — | Application roles are PLAYER, HOST, and ADMIN. | Permission group used by route guards. |
| `school_id` | VARCHAR(20) | no | — | unique | Login identifier assigned to the account. |
| `email` | VARCHAR(255) | no | — | unique | Contact email address. |
| `password_hash` | VARCHAR(60) | yes | — | bcrypt hash; never returned by the API | Hash compared during login; nullable for accounts that have not set a password. |
| `created_at` | TIMESTAMP | no | current timestamp | — | Time the account was created. |

## `question_sets`

Stores question-bank collections owned by a host. A set referenced by a session cannot be deleted.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `question_set_id` | BIGINT | no | auto number | primary key | Internal question-set identifier. |
| `user_id` | BIGINT | no | — | FK to `users.user_id`, delete restricted | Host account that owns the set. |
| `title` | VARCHAR(80) | no | — | — | Display title, validated by the API. |
| `description` | VARCHAR(500) | yes | — | — | Optional summary of the set. |
| `subject` | VARCHAR(120) | yes | — | — | Optional course or subject label. |
| `grade_level` | VARCHAR(40) | yes | — | — | Optional intended learner level. |
| `created_at` | TIMESTAMP | no | current timestamp | — | Time the set was created. |
| `cover_image_url` | VARCHAR(255) | yes | — | Added by a follow-up migration | Relative path of the uploaded PNG/JPEG cover. |

## `questions`

Stores question prompts and the index of the correct choice. Deleting a question set cascades to its questions.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `question_id` | BIGINT | no | auto number | primary key | Internal question identifier. |
| `question_set_id` | BIGINT | no | — | FK to `question_sets.question_set_id`, delete cascades | Parent question set. |
| `question_text` | TEXT | no | — | — | Prompt shown to a player. |
| `question_type` | ENUM | no | — | `multiple_choice` or `true_false` | Kind of question. |
| `difficulty_level` | SMALLINT | no | — | Positive integer validated by the API | Relative difficulty supplied by the host. |
| `time_limit_sec` | SMALLINT | no | 20 | Positive integer validated by the API | Time limit for answering, in seconds. |
| `correct_index` | SMALLINT | no | — | References the matching choice index in application logic | Zero-based index of the correct choice. |

## `question_choices`

Stores the displayed choices for a question. The composite primary key makes each choice index unique within its question.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `question_id` | BIGINT | no | — | FK to `questions.question_id`, composite primary key, delete cascades | Parent question. |
| `choice_index` | SMALLINT | no | — | Composite primary key | Zero-based display position of this choice. |
| `choice_text` | VARCHAR(120) | no | — | — | Text displayed for the choice. |

## `sessions`

Stores a hosted game, its join code, timing, and lifecycle state. A session protects its question set from deletion.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `session_id` | BIGINT | no | auto number | primary key | Internal game-session identifier. |
| `question_set_id` | BIGINT | no | — | FK to `question_sets.question_set_id`, delete restricted | Question set used by the game. |
| `join_code` | CHAR(6) | no | — | unique | Six-character code players use to join. |
| `status` | ENUM | no | `waiting` | `waiting`, `playing`, or `ended` | Game lifecycle state. |
| `duration_sec` | SMALLINT | no | 360 | — | Planned game duration in seconds. |
| `started_at` | TIMESTAMP | yes | — | — | Time play began. |
| `ended_at` | TIMESTAMP | yes | — | — | Time the host ended the game. |

## `seats`

Stores one player's participation and progress in a session. A player may occupy only one seat per session; nicknames are also unique within a session.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `seat_id` | BIGINT | no | auto number | primary key | Internal player-seat identifier. |
| `session_id` | BIGINT | no | — | FK to `sessions.session_id`, delete cascades | Game joined by the player. |
| `user_id` | BIGINT | no | — | FK to `users.user_id`, delete restricted | Account occupying the seat. |
| `nickname` | VARCHAR(20) | no | — | Unique with `session_id` | Name shown during the game. |
| `score` | INTEGER | no | 0 | — | Current points earned by the player. |
| `current_stage` | ENUM | no | `campus` | `campus`, `computer_lab`, `ccb`, `ict`, or `gate` | Current location in the game. |
| `time_penalty_sec` | SMALLINT | no | 0 | — | Accumulated time penalty in seconds. |
| `token_expires_at` | TIMESTAMP | yes | — | — | Optional expiration time for a game-seat token. |
| `completed` | BOOLEAN | no | false | — | Whether the player completed the escape. |

## `answers`

Records a player's selected choice and whether it was correct. The same seat cannot answer the same question twice.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `answer_id` | BIGINT | no | auto number | primary key | Internal answer identifier. |
| `seat_id` | BIGINT | no | — | FK to `seats.seat_id`, delete cascades; unique with `question_id` | Player seat that submitted the answer. |
| `question_id` | BIGINT | no | — | Composite FK with `choice_index`; unique with `seat_id` | Question answered. |
| `choice_index` | SMALLINT | no | — | Composite FK to `question_choices(question_id, choice_index)` | Selected choice. |
| `is_correct` | BOOLEAN | no | — | — | Whether the selected choice was correct when submitted. |
| `answered_at` | TIMESTAMP | no | — | — | Time the answer was recorded. |

## `reward_claims`

Records a reward selected by one seat, optionally targeting another seat.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `reward_claim_id` | BIGINT | no | auto number | primary key | Internal reward-claim identifier. |
| `seat_id` | BIGINT | no | — | FK to `seats.seat_id`, delete cascades | Player claiming the reward. |
| `target_seat_id` | BIGINT | yes | — | FK to `seats.seat_id`, delete sets null | Other seat affected by the reward, when applicable. |
| `stage` | ENUM | no | — | `computer_lab`, `ccb`, or `ict` | Stage at which the reward was claimed. |
| `box_index` | SMALLINT | no | — | — | Index of the selected reward box. |
| `reward_type` | ENUM | no | — | `points_10`, `points_20`, or `room_swap` | Reward selected. |
| `points_awarded` | INTEGER | no | 0 | — | Number of points added by the reward. |
| `claimed_at` | TIMESTAMP | no | — | — | Time the reward was claimed. |
