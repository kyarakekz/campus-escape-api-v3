jest.mock('../../src/repositories/results.repository', () => ({
  findFinishedGamePlayers: jest.fn(),
}));

const resultsRepository = require('../../src/repositories/results.repository');
const { listFinishedGames, rankPlayers } = require('../../src/services/results.service');

const row = (overrides = {}) => ({
  session_code: '123456',
  started_at: '2026-12-01T10:00:00.000Z',
  ended_at: '2026-12-01T10:06:00.000Z',
  school_id: '2099-3001',
  nickname: 'Ari',
  score: 1200,
  completed: true,
  ...overrides,
});

beforeEach(() => resultsRepository.findFinishedGamePlayers.mockReset());

test('ranks players by score and skips ranks after ties', () => {
  const ranked = rankPlayers([
    { nickname: 'Rin', score: 10, completed: true },
    { nickname: 'Bea', score: 8, completed: true },
    { nickname: 'Ana', score: 8, completed: true },
    { nickname: 'Sol', score: 1, completed: true },
  ]);

  expect(ranked.map(({ nickname, rank }) => [nickname, rank])).toEqual([
    ['Rin', 1], ['Ana', 2], ['Bea', 2], ['Sol', 4],
  ]);
});

test('does not rank players who did not complete the game', () => {
  const ranked = rankPlayers([
    { nickname: 'Ari', score: 100, completed: true },
    { nickname: 'Mika', score: 900, completed: false },
  ]);
  expect(ranked.find((p) => p.nickname === 'Mika').rank).toBeNull();
  expect(ranked.find((p) => p.nickname === 'Ari').rank).toBe(1);
});

test('returns no games when repository has no finished rows', async () => {
  resultsRepository.findFinishedGamePlayers.mockResolvedValue([]);
  await expect(listFinishedGames(null)).resolves.toEqual([]);
  expect(resultsRepository.findFinishedGamePlayers).toHaveBeenCalledWith(null);
});

test('groups rows by session and ranks each game independently', async () => {
  resultsRepository.findFinishedGamePlayers.mockResolvedValue([
    row({ nickname: 'Ari', score: 1000 }),
    row({ nickname: 'Mika', school_id: '2099-3002', score: 900 }),
    row({ session_code: '654321', nickname: 'Sol', score: 500 }),
  ]);

  const games = await listFinishedGames();
  expect(games).toHaveLength(2);
  expect(games[0].session_code).toBe('123456');
  expect(games[0].players.map((p) => p.rank)).toEqual([1, 2]);
  expect(games[1].players[0].rank).toBe(1);
});

test('orders games by their end time and passes the since filter through', async () => {
  const since = new Date('2026-12-01T00:00:00.000Z');
  resultsRepository.findFinishedGamePlayers.mockResolvedValue([
    row({ session_code: '222222', ended_at: '2026-12-01T12:00:00.000Z' }),
    row({ session_code: '111111', ended_at: '2026-12-01T11:00:00.000Z' }),
  ]);

  const games = await listFinishedGames(since);
  expect(resultsRepository.findFinishedGamePlayers).toHaveBeenCalledWith(since);
  expect(games.map((g) => g.session_code)).toEqual(['111111', '222222']);
});

test('builds a podium from completed top-three players only', async () => {
  resultsRepository.findFinishedGamePlayers.mockResolvedValue([
    row({ nickname: 'Ana', score: 1200 }),
    row({ nickname: 'Bea', school_id: '2099-3002', score: 1000 }),
    row({ nickname: 'Cy', school_id: '2099-3003', score: 800 }),
    row({ nickname: 'Dee', school_id: '2099-3004', score: 700, completed: false }),
  ]);

  const [game] = await listFinishedGames();
  expect(game.podium.map((p) => p.nickname)).toEqual(['Ana', 'Bea', 'Cy']);
  expect(game.players.find((p) => p.nickname === 'Dee').rank).toBeNull();
  expect(game.started_at).toBe('2026-12-01T10:00:00.000Z');
});
