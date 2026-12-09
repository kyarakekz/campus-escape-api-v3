const { Router } = require('express');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const uploadCover = require('../middlewares/upload-cover');
const controller = require('../controllers/question-set.controller');
const questionController = require('../controllers/question.controller');

const {
  questionSetIdRule,
  questionSetListRules,
  getQuestionSetRules,
  createQuestionSetRules,
  updateQuestionSetRules,
} = require('../validators/question-set.validator');

const {
  questionIdRule,
  questionListRules,
  createQuestionRules,
  updateQuestionRules,
} = require('../validators/question.validator');

const router = Router();

router.get(
  '/',
  requireUser('HOST'),
  questionSetListRules,
  validate,
  controller.listQuestionSets
);

router.post(
  '/',
  requireUser('HOST'),
  createQuestionSetRules,
  validate,
  controller.createQuestionSet
);

router.get(
  '/:questionSetId/questions',
  requireUser('HOST'),
  questionListRules,
  validate,
  questionController.listQuestions
);

router.post(
  '/:questionSetId/questions',
  requireUser('HOST'),
  createQuestionRules,
  validate,
  questionController.createQuestion
);

router.patch(
  '/:questionSetId/questions/:questionId',
  requireUser('HOST'),
  updateQuestionRules,
  validate,
  questionController.updateQuestion
);

router.delete(
  '/:questionSetId/questions/:questionId',
  requireUser('HOST'),
  questionSetIdRule,
  questionIdRule,
  validate,
  questionController.deleteQuestion
);

router.put(
  '/:questionSetId/cover',
  requireUser('HOST'),
  questionSetIdRule,
  validate,
  uploadCover,
  controller.uploadCover
);

router.get(
  '/:questionSetId',
  requireUser('HOST'),
  getQuestionSetRules,
  validate,
  controller.getQuestionSet
);

router.put(
  '/:questionSetId',
  requireUser('HOST'),
  updateQuestionSetRules,
  validate,
  controller.updateQuestionSet
);

router.delete(
  '/:questionSetId',
  requireUser('HOST'),
  questionSetIdRule,
  validate,
  controller.deleteQuestionSet
);

module.exports = router;