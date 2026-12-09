const { matchedData } = require('express-validator');
const questionSetService = require('../services/question-set.service');

async function listQuestionSets(req, res) {
  const filters = matchedData(req, { locations: ['query'] });
  const result = await questionSetService.listForUser(
    req.user.user_id,
    filters
  );

  res.status(200).json(result);
}

async function getQuestionSet(req, res) {
  const { questionSetId } = matchedData(req, { locations: ['params'] });
  const { include } = matchedData(req, { locations: ['query'] });

  const questionSet = await questionSetService.getForUser(
    questionSetId,
    req.user.user_id,
    { includeQuestions: include === 'questions' }
  );

  res.status(200).json({ question_set: questionSet });
}

async function createQuestionSet(req, res) {
  const values = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetService.createForUser(
    req.user.user_id,
    values
  );

  res.status(201).json({ question_set: questionSet });
}

async function updateQuestionSet(req, res) {
  const { questionSetId } = matchedData(req, { locations: ['params'] });
  const values = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetService.updateForUser(
    questionSetId,
    req.user.user_id,
    values
  );

  res.status(200).json({ question_set: questionSet });
}

async function uploadCover(req, res) {
  const { questionSetId } = matchedData(req, { locations: ['params'] });
  const coverImageUrl = `/uploads/covers/${req.file.filename}`;
  const questionSet = await questionSetService.updateForUser(
    questionSetId,
    req.user.user_id,
    { cover_image_url: coverImageUrl }
  );

  res.status(200).json({ question_set: questionSet });
}

async function deleteQuestionSet(req, res) {
  const { questionSetId } = matchedData(req, { locations: ['params'] });
  await questionSetService.deleteForUser(questionSetId, req.user.user_id);

  res.status(204).end();
}

module.exports = {
  listQuestionSets,
  getQuestionSet,
  createQuestionSet,
  updateQuestionSet,
  uploadCover,
  deleteQuestionSet,
};