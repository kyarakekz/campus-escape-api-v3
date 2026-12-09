const path = require('path');
const { app, request, bearer } = require('../setup/helpers');
const { sequelize, User } = require('../../src/models');

const DEMO_PASSWORD = 'CampusDemo2026!';
const ADMIN_TEST_SCHOOL_ID = '2099-3996';
const ADMIN_TEST_PASSWORD = 'AdminPass2026!';
const hostId = '2099-3000';
const otherHostId = '2099-3004';
let hostAuth;
let otherHostAuth;
let createdSetId;
let createdQuestionId;

async function adminBearer() {
  let admin = await User.findOne({ where: { school_id: ADMIN_TEST_SCHOOL_ID } });
  if (!admin) {
    const registration = await request(app).post('/api/v1/auth/register').send({
      school_id: ADMIN_TEST_SCHOOL_ID,
      full_name: 'Jest Admin',
      email: 'jest-admin@example.test',
      password: ADMIN_TEST_PASSWORD,
    });
    if (registration.status !== 201) {
      throw new Error(`admin test account registration answered ${registration.status}`);
    }
    admin = await User.findOne({ where: { school_id: ADMIN_TEST_SCHOOL_ID } });
  }

  await admin.update({ role: 'ADMIN' });
  const login = await request(app).post('/api/v1/auth/login').send({
    school_id: ADMIN_TEST_SCHOOL_ID,
    password: ADMIN_TEST_PASSWORD,
  });
  if (login.status !== 200) throw new Error(`admin test login answered ${login.status}`);
  return { authorization: `Bearer ${login.body.token}`, userId: admin.user_id };
}

beforeAll(async () => {
  hostAuth = await bearer(hostId);
  otherHostAuth = await bearer(otherHostId);

  const response = await request(app)
    .post('/api/v1/question-sets')
    .set('Authorization', hostAuth)
    .send({ title: 'Jest question set', description: 'Integration fixture', subject: 'Testing', grade_level: 'College' });
  createdSetId = response.body.question_set.question_set_id;

  const question = await request(app)
    .post(`/api/v1/question-sets/${createdSetId}/questions`)
    .set('Authorization', hostAuth)
    .send({
      question_text: 'Which answer is correct?',
      question_type: 'multiple_choice',
      difficulty_level: 1,
      time_limit_sec: 20,
      choices: [
        { choice_text: 'Correct', is_correct: true },
        { choice_text: 'Incorrect', is_correct: false },
      ],
    });
  createdQuestionId = question.body.question.question_id;
});

test('login returns a bearer token and a public account', async () => {
  const res = await request(app).post('/api/v1/auth/login').send({ school_id: hostId, password: DEMO_PASSWORD });
  expect(res.status).toBe(200);
  expect(res.body.token).toEqual(expect.any(String));
  expect(res.body.token_type).toBe('Bearer');
  expect(res.body.user).not.toHaveProperty('password_hash');
});

test('login rejects an unknown school ID with the shared credentials error', async () => {
  const res = await request(app).post('/api/v1/auth/login').send({ school_id: '2099-3998', password: DEMO_PASSWORD });
  expect(res.status).toBe(401);
  expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
});

test('login validates missing credentials', async () => {
  const res = await request(app).post('/api/v1/auth/login').send({ school_id: hostId });
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('VALIDATION_FAILED');
});

test('register creates a PLAYER and never returns its password hash', async () => {
  const res = await request(app).post('/api/v1/auth/register').send({
    school_id: '2099-3999',
    full_name: 'Test Player',
    email: 'test-player@example.test',
    password: 'NewPass2026!',
    role: 'ADMIN',
  });
  expect(res.status).toBe(201);
  expect(res.body.user.role).toBe('PLAYER');
  expect(res.body.user).not.toHaveProperty('password_hash');
});

test('register rejects a duplicate school ID', async () => {
  const res = await request(app).post('/api/v1/auth/register').send({
    school_id: '2099-3999', full_name: 'Another Player', email: 'another@example.test', password: 'OtherPass2026!',
  });
  expect(res.status).toBe(409);
});

test('register rejects a weak password', async () => {
  const res = await request(app).post('/api/v1/auth/register').send({
    school_id: '2099-3997', full_name: 'Weak Player', email: 'weak@example.test', password: 'short',
  });
  expect(res.status).toBe(400);
});

test('account endpoint requires a token', async () => {
  const res = await request(app).get('/api/v1/auth/me');
  expect(res.status).toBe(401);
  expect(res.body.error.code).toBe('AUTH_REQUIRED');
});

test('account endpoint returns the signed-in user without a password hash', async () => {
  const res = await request(app).get('/api/v1/auth/me').set('Authorization', hostAuth);
  expect(res.status).toBe(200);
  expect(res.body.user.school_id).toBe(hostId);
  expect(res.body.user).not.toHaveProperty('password_hash');
});

test('an invalid token is rejected', async () => {
  const res = await request(app).get('/api/v1/auth/me').set('Authorization', 'Bearer invalid-token');
  expect(res.status).toBe(401);
  expect(res.body.error.code).toBe('INVALID_TOKEN');
});

test('question-set list returns the paginated envelope for a host', async () => {
  const res = await request(app).get('/api/v1/question-sets?page=1&limit=10').set('Authorization', hostAuth);
  expect(res.status).toBe(200);
  expect(res.body.data).toEqual(expect.any(Array));
  expect(res.body.meta).toMatchObject({ page: 1, limit: 10 });
});

test('question-set list rejects a player token', async () => {
  const playerAuth = await bearer('2099-3001');
  const res = await request(app).get('/api/v1/question-sets').set('Authorization', playerAuth);
  expect(res.status).toBe(403);
});

test('question-set creation rejects a short title', async () => {
  const res = await request(app).post('/api/v1/question-sets').set('Authorization', hostAuth).send({ title: 'x' });
  expect(res.status).toBe(400);
});

test('a host can retrieve a question set they own', async () => {
  const res = await request(app).get(`/api/v1/question-sets/${createdSetId}`).set('Authorization', hostAuth);
  expect(res.status).toBe(200);
  expect(res.body.question_set.question_set_id).toBe(createdSetId);
});

test('a host cannot retrieve another host\'s question set', async () => {
  const res = await request(app).get(`/api/v1/question-sets/${createdSetId}`).set('Authorization', otherHostAuth);
  expect(res.status).toBe(403);
});

test('question-set update replaces all editable fields', async () => {
  const res = await request(app).put(`/api/v1/question-sets/${createdSetId}`).set('Authorization', hostAuth).send({
    title: 'Updated Jest set', description: 'Updated', subject: 'Software Engineering', grade_level: 'College',
  });
  expect(res.status).toBe(200);
  expect(res.body.question_set.title).toBe('Updated Jest set');
});

test('question-set update rejects a title-only body', async () => {
  const res = await request(app).put(`/api/v1/question-sets/${createdSetId}`).set('Authorization', hostAuth).send({ title: 'Only title' });
  expect(res.status).toBe(400);
});

test('question-set deletion is blocked when a session uses the set', async () => {
  const res = await request(app).delete('/api/v1/question-sets/1').set('Authorization', hostAuth);
  expect(res.status).toBe(409);
});

test('question list returns choices without requiring a request body', async () => {
  const res = await request(app).get(`/api/v1/question-sets/${createdSetId}/questions?page=1&limit=10`).set('Authorization', hostAuth);
  expect(res.status).toBe(200);
  expect(res.body.data[0].choices).toHaveLength(2);
});

test('question list rejects an unsupported sort column', async () => {
  const res = await request(app).get(`/api/v1/question-sets/${createdSetId}/questions?sort=not_a_column`).set('Authorization', hostAuth);
  expect(res.status).toBe(400);
});

test('question update changes question text', async () => {
  const res = await request(app).patch(`/api/v1/question-sets/${createdSetId}/questions/${createdQuestionId}`)
    .set('Authorization', hostAuth)
    .send({ question_text: 'Updated question text' });
  expect(res.status).toBe(200);
  expect(res.body.question.question_text).toBe('Updated question text');
});

test('question deletion returns no content', async () => {
  const res = await request(app).delete(`/api/v1/question-sets/${createdSetId}/questions/${createdQuestionId}`).set('Authorization', hostAuth);
  expect(res.status).toBe(204);
  expect(res.text).toBe('');
});

test('cover upload rejects a non-image file', async () => {
  const res = await request(app)
    .put(`/api/v1/question-sets/${createdSetId}/cover`)
    .set('Authorization', hostAuth)
    .attach('cover', path.join(__dirname, '../../postman/fixtures/not-a-picture.txt'));
  expect(res.status).toBe(400);
});

test('cover upload rejects files larger than one megabyte', async () => {
  const res = await request(app)
    .put(`/api/v1/question-sets/${createdSetId}/cover`)
    .set('Authorization', hostAuth)
    .attach('cover', path.join(__dirname, '../../postman/fixtures/too-large.png'));
  expect(res.status).toBe(413);
});

test('admins can list accounts and cannot change their own role', async () => {
  const { authorization: adminAuth, userId } = await adminBearer();
  const list = await request(app).get('/api/v1/users').set('Authorization', adminAuth);
  expect(list.status).toBe(200);
  expect(list.body.users.length).toBeGreaterThan(0);

  const selfChange = await request(app).patch(`/api/v1/users/${userId}/role`).set('Authorization', adminAuth).send({ role: 'HOST' });
  expect(selfChange.status).toBe(409);
});

test('admin role update validates the role and reports a missing user', async () => {
  const { authorization: adminAuth } = await adminBearer();
  const badRole = await request(app).patch('/api/v1/users/2/role').set('Authorization', adminAuth).send({ role: 'ROOT' });
  expect(badRole.status).toBe(400);
  const missingUser = await request(app).patch('/api/v1/users/99999/role').set('Authorization', adminAuth).send({ role: 'PLAYER' });
  expect(missingUser.status).toBe(404);
});

afterAll(async () => {
  await sequelize.close();
});
