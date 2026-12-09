const questionRepository = require('../repositories/question.repository');
const questionSetRepository = require('../repositories/question-set.repository');
const questionSetService = require('./question-set.service');
const { notFound, conflict } = require('../errors/app-error');

async function ensureQuestionSetEditable(questionSetId, userId) {
  await questionSetService.getForUser(questionSetId, userId);

  if (await questionSetRepository.hasSessions(questionSetId)) {
    throw conflict(
      'QUESTION_SET_IN_USE',
      'Cannot change questions in a set that is used by a session.'
    );
  }
}

async function listForSet(questionSetId, userId, options) {
  await questionSetService.getForUser(questionSetId, userId);
  return questionRepository.findAllByQuestionSetId(questionSetId, options);
}

async function getForSet(questionSetId, questionId, userId) {
  await questionSetService.getForUser(questionSetId, userId);

  const question = await questionRepository.findByIdAndQuestionSetId(
    questionId,
    questionSetId
  );

  if (!question) {
    throw notFound('QUESTION_NOT_FOUND', 'Question not found.');
  }

  return question;
}

async function createForSet(questionSetId, userId, values) {
  await ensureQuestionSetEditable(questionSetId, userId);
  return questionRepository.createWithChoices(questionSetId, values);
}

async function updateForSet(questionSetId, questionId, userId, values) {
  await ensureQuestionSetEditable(questionSetId, userId);

  const question = await getForSet(questionSetId, questionId, userId);
  return questionRepository.updateWithChoices(question, values);
}

async function deleteForSet(questionSetId, questionId, userId) {
  await ensureQuestionSetEditable(questionSetId, userId);

  const question = await getForSet(questionSetId, questionId, userId);
  await questionRepository.remove(question);
}

module.exports = {
  listForSet,
  getForSet,
  createForSet,
  updateForSet,
  deleteForSet,
};