const { body, param, query } = require('express-validator');
const { pageRules, sortRules } = require('./list.validator');

const questionSetIdRule = param('questionSetId')
  .isInt({ min: 1 })
  .withMessage('questionSetId must be a positive integer.');

const optionalText = (field, maxLength) =>
  body(field)
    .optional({ nullable: true })
    .isString()
    .withMessage(`${field} must be text.`)
    .bail()
    .isLength({ max: maxLength })
    .withMessage(`${field} must be at most ${maxLength} characters.`);

const questionSetListRules = [
  ...pageRules,
  ...sortRules(['title', 'subject', 'grade_level', 'created_at']),
  query('q')
    .optional()
    .isString()
    .withMessage('q must be text.')
    .bail()
    .trim()
    .isLength({ max: 120 })
    .withMessage('q must be at most 120 characters.'),
];

const getQuestionSetRules = [
  questionSetIdRule,
  query('include')
    .optional()
    .isIn(['questions'])
    .withMessage('include must be questions.'),
];

const createQuestionSetRules = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 80 })
    .withMessage('title must be between 3 and 80 characters.'),
  optionalText('description', 500),
  optionalText('subject', 120),
  optionalText('grade_level', 40),
];

const requiredNullableText = (field, maxLength) =>
  body(field)
    .custom((value, { req }) =>
      Object.prototype.hasOwnProperty.call(req.body || {}, field)
    )
    .withMessage(`${field} is required.`)
    .bail()
    .if((value) => value !== null)
    .isString()
    .withMessage(`${field} must be text.`)
    .bail()
    .isLength({ max: maxLength })
    .withMessage(`${field} must be at most ${maxLength} characters.`);

const updateQuestionSetRules = [
  questionSetIdRule,
  body('title')
    .exists()
    .withMessage('title is required.')
    .bail()
    .isString()
    .withMessage('title must be text.')
    .bail()
    .trim()
    .isLength({ min: 3, max: 80 })
    .withMessage('title must be between 3 and 80 characters.'),
  requiredNullableText('description', 500),
  requiredNullableText('subject', 120),
  requiredNullableText('grade_level', 40),
];

module.exports = {
  questionSetIdRule,
  questionSetListRules,
  getQuestionSetRules,
  createQuestionSetRules,
  updateQuestionSetRules,
};