const { matchedData } = require('express-validator');
const sessionService = require('../services/session.service');

async function create(req, res) {
  const values = matchedData(req, { locations: ['body'] });
  const session = await sessionService.createForHost(req.user.user_id, values);
  res.status(201).json({ session });
}

async function join(req, res) {
  const { joinCode } = matchedData(req, { locations: ['params'] });
  const { nickname } = matchedData(req, { locations: ['body'] });
  const { session, seat } = await sessionService.join(joinCode, req.user.user_id, nickname);
  res.status(201).json({
    session: { session_id: session.session_id, join_code: session.join_code, status: session.status },
    seat: { seat_id: seat.seat_id, nickname: seat.nickname, current_stage: seat.current_stage },
  });
}

async function start(req, res) {
  const { joinCode } = matchedData(req, { locations: ['params'] });
  const session = await sessionService.start(joinCode, req.user.user_id);
  res.status(200).json({ session });
}

async function currentQuestion(req, res) {
  const { joinCode } = matchedData(req, { locations: ['params'] });
  const question = await sessionService.currentQuestion(joinCode, req.user.user_id);
  res.status(200).json({ question });
}

async function answer(req, res) {
  const { joinCode } = matchedData(req, { locations: ['params'] });
  const values = matchedData(req, { locations: ['body'] });
  const answerResult = await sessionService.submitAnswer(joinCode, req.user.user_id, values);
  res.status(201).json({ answer: answerResult });
}

async function close(req, res) {
  const { joinCode } = matchedData(req, { locations: ['params'] });
  const session = await sessionService.close(joinCode, req.user.user_id);
  res.status(200).json({ session });
}

module.exports = { create, join, start, currentQuestion, answer, close };
