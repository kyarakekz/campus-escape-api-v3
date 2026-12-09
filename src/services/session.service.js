const { randomInt } = require('crypto');
const { Op } = require('sequelize');
const { Session, Seat, Answer, Question, QuestionChoice, QuestionSet, sequelize } = require('../models');
const questionSetService = require('./question-set.service');
const { badRequest, conflict, forbidden, notFound } = require('../errors/app-error');

const STAGES = ['campus', 'computer_lab', 'ccb', 'ict', 'gate'];

async function findByCode(joinCode) {
  const session = await Session.findOne({
    where: { join_code: joinCode },
    include: [{ model: QuestionSet, as: 'questionSet' }],
  });
  if (!session) throw notFound('SESSION_NOT_FOUND', 'Game session not found.');
  return session;
}

function assertHostOwns(session, userId) {
  if (String(session.questionSet.user_id) !== String(userId)) {
    throw forbidden('This game belongs to another host.');
  }
}

async function seatFor(session, userId) {
  const seat = await Seat.findOne({ where: { session_id: session.session_id, user_id: userId } });
  if (!seat) throw forbidden('Join this game before playing.');
  return seat;
}

async function createForHost(userId, { question_set_id, duration_sec = 360 }) {
  await questionSetService.getForUser(question_set_id, userId);
  const questionCount = await Question.count({ where: { question_set_id } });
  if (questionCount === 0) throw badRequest('QUESTION_SET_EMPTY', 'Add at least one question before starting a game.');

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const joinCode = String(randomInt(100000, 1000000));
    try {
      return await Session.create({ question_set_id, join_code: joinCode, duration_sec, status: 'waiting' });
    } catch (error) {
      if (error.name !== 'SequelizeUniqueConstraintError' || attempt === 4) throw error;
    }
  }
}

async function join(joinCode, userId, nickname) {
  const session = await findByCode(joinCode);
  if (session.status !== 'waiting') throw conflict('SESSION_NOT_JOINABLE', 'This game is no longer accepting players.');
  const seat = await Seat.create({ session_id: session.session_id, user_id: userId, nickname });
  return { session, seat };
}

async function start(joinCode, userId) {
  const session = await findByCode(joinCode);
  assertHostOwns(session, userId);
  if (session.status !== 'waiting') throw conflict('SESSION_NOT_WAITING', 'Only a waiting game can be started.');
  const players = await Seat.count({ where: { session_id: session.session_id } });
  if (players < 1) throw conflict('SESSION_NEEDS_PLAYER', 'At least one player must join before the game starts.');
  await session.update({ status: 'playing', started_at: new Date() });
  return session;
}

async function currentQuestion(joinCode, userId) {
  const session = await findByCode(joinCode);
  if (session.status !== 'playing') throw conflict('SESSION_NOT_PLAYING', 'This game is not in progress.');
  const seat = await seatFor(session, userId);
  const answered = await Answer.findAll({ where: { seat_id: seat.seat_id }, attributes: ['question_id'] });
  const answeredIds = answered.map((answer) => answer.question_id);
  const question = await Question.findOne({
    where: {
      question_set_id: session.question_set_id,
      ...(answeredIds.length ? { question_id: { [Op.notIn]: answeredIds } } : {}),
    },
    include: [{ model: QuestionChoice, as: 'choices', attributes: ['choice_index', 'choice_text'] }],
    order: [['question_id', 'ASC'], [{ model: QuestionChoice, as: 'choices' }, 'choice_index', 'ASC']],
  });
  if (!question) throw notFound('NO_MORE_QUESTIONS', 'There are no unanswered questions.');
  return {
    question_id: question.question_id,
    question_text: question.question_text,
    question_type: question.question_type,
    difficulty_level: question.difficulty_level,
    time_limit_sec: question.time_limit_sec,
    choices: question.choices.map(({ choice_index, choice_text }) => ({ choice_index, choice_text })),
  };
}

async function submitAnswer(joinCode, userId, { question_id, choice_index }) {
  const session = await findByCode(joinCode);
  if (session.status !== 'playing') throw conflict('SESSION_NOT_PLAYING', 'This game is not in progress.');
  const seat = await seatFor(session, userId);
  const nextQuestion = await currentQuestion(joinCode, userId);
  if (String(nextQuestion.question_id) !== String(question_id)) {
    throw conflict('QUESTION_OUT_OF_ORDER', 'Answer the next unanswered question in order.');
  }
  const question = await Question.findOne({ where: { question_id, question_set_id: session.question_set_id } });
  if (!question) throw notFound('QUESTION_NOT_FOUND', 'Question not found in this game.');
  const choice = await QuestionChoice.findOne({ where: { question_id, choice_index } });
  if (!choice) throw badRequest('CHOICE_NOT_FOUND', 'The selected choice does not exist.');
  if (await Answer.findOne({ where: { seat_id: seat.seat_id, question_id } })) {
    throw conflict('QUESTION_ALREADY_ANSWERED', 'You have already answered this question.');
  }

  const questions = await Question.findAll({
    where: { question_set_id: session.question_set_id },
    attributes: ['question_id'],
    order: [['question_id', 'ASC']],
  });
  const position = questions.findIndex((item) => String(item.question_id) === String(question_id));
  const isFinalQuestion = position === questions.length - 1;
  const isCorrect = Number(question.correct_index) === Number(choice_index);
  const stageIndex = Math.min(STAGES.length - 1, Math.floor(((position + 1) * STAGES.length) / questions.length));
  const pointsAwarded = isCorrect ? 100 : 0;

  const answer = await sequelize.transaction(async (transaction) => {
    const created = await Answer.create({
      seat_id: seat.seat_id,
      question_id,
      choice_index,
      is_correct: isCorrect,
      answered_at: new Date(),
    }, { transaction });
    await seat.update({
      score: Number(seat.score) + pointsAwarded,
      current_stage: STAGES[stageIndex],
      completed: Boolean(isCorrect && isFinalQuestion),
    }, { transaction });
    return created;
  });

  return {
    answer_id: answer.answer_id,
    question_id: answer.question_id,
    choice_index: answer.choice_index,
    is_correct: isCorrect,
    points_awarded: pointsAwarded,
    score: Number(seat.score),
    current_stage: seat.current_stage,
    completed: seat.completed,
  };
}

async function close(joinCode, userId) {
  const session = await findByCode(joinCode);
  assertHostOwns(session, userId);
  if (session.status === 'ended') throw conflict('SESSION_ALREADY_ENDED', 'This game has already ended.');
  await session.update({ status: 'ended', ended_at: new Date() });
  return session;
}

module.exports = { createForHost, join, start, currentQuestion, submitAnswer, close };
