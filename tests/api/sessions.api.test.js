const { app, request, bearer } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

let hostAuth;
let playerAuth;
let otherHostAuth;

beforeAll(async () => {
  hostAuth = await bearer('2099-3000');
  playerAuth = await bearer('2099-3001');
  otherHostAuth = await bearer('2099-3004');
});

afterAll(async () => {
  await sequelize.close();
});

test('host starts a game, player completes the final question, and Hub results list it', async () => {
  const created = await request(app)
    .post('/api/v1/sessions')
    .set('Authorization', hostAuth)
    .send({ question_set_id: 1, duration_sec: 360 });
  expect(created.status).toBe(201);
  const joinCode = created.body.session.join_code;

  const joined = await request(app)
    .post(`/api/v1/sessions/${joinCode}/join`)
    .set('Authorization', playerAuth)
    .send({ nickname: 'Test Player' });
  expect(joined.status).toBe(201);

  const started = await request(app)
    .post(`/api/v1/sessions/${joinCode}/start`)
    .set('Authorization', hostAuth);
  expect(started.status).toBe(200);
  expect(started.body.session.status).toBe('playing');

  const current = await request(app)
    .get(`/api/v1/sessions/${joinCode}/questions/current`)
    .set('Authorization', playerAuth);
  expect(current.status).toBe(200);
  expect(current.body.question.choices).toHaveLength(4);
  expect(current.body.question).not.toHaveProperty('correct_index');

  const answer = await request(app)
    .post(`/api/v1/sessions/${joinCode}/answers`)
    .set('Authorization', playerAuth)
    .send({ question_id: current.body.question.question_id, choice_index: 3 });
  expect(answer.status).toBe(201);
  expect(answer.body.answer).toMatchObject({ is_correct: true, completed: true, current_stage: 'gate' });

  const closed = await request(app)
    .post(`/api/v1/sessions/${joinCode}/close`)
    .set('Authorization', hostAuth);
  expect(closed.status).toBe(200);
  expect(closed.body.session.status).toBe('ended');

  const results = await request(app)
    .get('/api/v1/results')
    .set('X-Hub-Key', process.env.HUB_API_KEY);
  expect(results.status).toBe(200);
  const game = results.body.results.find((item) => item.session_code === joinCode);
  expect(game.players.some((player) => player.school_id === '2099-3001' && player.completed)).toBe(true);
});

test('creating a session validates its question-set ID', async () => {
  const res = await request(app).post('/api/v1/sessions').set('Authorization', hostAuth).send({ question_set_id: 'bad' });
  expect(res.status).toBe(400);
});

test('a player cannot create a hosted session', async () => {
  const res = await request(app).post('/api/v1/sessions').set('Authorization', playerAuth).send({ question_set_id: 1 });
  expect(res.status).toBe(403);
});

test('a host cannot start another host\'s session', async () => {
  const created = await request(app).post('/api/v1/sessions').set('Authorization', hostAuth).send({ question_set_id: 1 });
  const code = created.body.session.join_code;
  const res = await request(app).post(`/api/v1/sessions/${code}/start`).set('Authorization', otherHostAuth);
  expect(res.status).toBe(403);
});

test('joining a missing session returns 404', async () => {
  const res = await request(app)
    .post('/api/v1/sessions/999999/join')
    .set('Authorization', playerAuth)
    .send({ nickname: 'Missing game' });
  expect(res.status).toBe(404);
});
