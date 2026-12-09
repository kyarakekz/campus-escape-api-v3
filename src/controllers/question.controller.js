const { matchedData } = require('express-validator');
const questionService = require('../services/question.service');

async function listQuestions(req, res) {
  const { questionSetId } = matchedData(req, { locations: ['params'] });
  const options = matchedData(req, { locations: ['query'] });
  const result = await questionService.listForSet(
    questionSetId,
    req.user.user_id,
    options
  );

  res.status(200).json(result);
}

async function getQuestion(req, res) {
  const { questionSetId, questionId } = matchedData(req, {
    locations: ['params'],
  });
  const question = await questionService.getForSet(
    questionSetId,
    questionId,
    req.user.user_id
  );

  res.status(200).json({ question });
}

async function createQuestion(req, res) {
  const { questionSetId } = matchedData(req, { locations: ['params'] });
  const values = matchedData(req, { locations: ['body'] });
  const question = await questionService.createForSet(
    questionSetId,
    req.user.user_id,
    values
  );

  res.status(201).json({ question });
}

async function updateQuestion(req, res) {
  const { questionSetId, questionId } = matchedData(req, {
    locations: ['params'],
  });
  const values = matchedData(req, { locations: ['body'] });
  const question = await questionService.updateForSet(
    questionSetId,
    questionId,
    req.user.user_id,
    values
  );

  res.status(200).json({ question });
}

async function deleteQuestion(req, res) {
  const { questionSetId, questionId } = matchedData(req, {
    locations: ['params'],
  });
  await questionService.deleteForSet(
    questionSetId,
    questionId,
    req.user.user_id
  );

  res.status(204).end();
}

module.exports = {
  listQuestions,
  getQuestion,
  createQuestion,
  updateQuestion,
  deleteQuestion,
};