const { body, param } = require('express-validator');

const joinCodeRule = param('joinCode')
  .matches(/^\d{6}$/)
  .withMessage('joinCode must be a six-digit code.');

const createSessionRules = [
  body('question_set_id').isInt({ min: 1 }).withMessage('question_set_id must be a positive integer.').bail().toInt(),
  body('duration_sec').optional().isInt({ min: 1, max: 32767 }).withMessage('duration_sec must be a positive small integer.').bail().toInt(),
];

const joinSessionRules = [
  joinCodeRule,
  body('nickname').isString().withMessage('nickname must be text.').bail().trim().isLength({ min: 1, max: 20 }).withMessage('nickname must be 1 to 20 characters.'),
];

const sessionCodeRules = [joinCodeRule];

const answerRules = [
  joinCodeRule,
  body('question_id').isInt({ min: 1 }).withMessage('question_id must be a positive integer.').bail().toInt(),
  body('choice_index').isInt({ min: 0 }).withMessage('choice_index must be a non-negative integer.').bail().toInt(),
];

module.exports = { createSessionRules, joinSessionRules, sessionCodeRules, answerRules };
