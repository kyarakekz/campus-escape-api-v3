const { body, param, query } = require('express-validator');
const { pageRules, sortRules } = require('./list.validator');

const questionSetIdRule = param('questionSetId')
  .isInt({ min: 1 })
  .withMessage('questionSetId must be a positive integer.')
  .bail()
  .toInt();

const questionIdRule = param('questionId')
  .isInt({ min: 1 })
  .withMessage('questionId must be a positive integer.')
  .bail()
  .toInt();

const questionListRules = [
  questionSetIdRule,
  ...pageRules,
  ...sortRules([
    'question_id',
    'question_text',
    'difficulty_level',
    'time_limit_sec',
  ]),
  query('q')
    .optional()
    .isString()
    .withMessage('q must be text.')
    .bail()
    .trim()
    .isLength({ max: 120 })
    .withMessage('q must be at most 120 characters.'),
];

const createQuestionRules = [
  questionSetIdRule,
  body('question_text')
    .isString()
    .withMessage('question_text must be text.')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('question_text is required.'),
  body('question_type')
    .isIn(['multiple_choice', 'true_false'])
    .withMessage('question_type must be multiple_choice or true_false.'),
  body('difficulty_level')
    .isInt({ min: 1, max: 32767 })
    .withMessage('difficulty_level must be a positive small integer.')
    .bail()
    .toInt(),
  body('time_limit_sec')
    .optional()
    .isInt({ min: 1, max: 32767 })
    .withMessage('time_limit_sec must be a positive small integer.')
    .bail()
    .toInt(),
  body('choices')
    .isArray({ min: 2 })
    .withMessage('choices must contain at least two choices.')
    .bail()
    .custom((choices, { req }) => {
      const correctCount = choices.filter(
        (choice) => choice && choice.is_correct === true
      ).length;

      if (correctCount !== 1) return false;
      if (req.body.question_type === 'true_false' && choices.length !== 2) {
        return false;
      }

      return true;
    })
    .withMessage('choices need exactly one correct choice; true/false needs two.'),
  body('choices.*.choice_text')
    .isString()
    .withMessage('Each choice_text must be text.')
    .bail()
    .trim()
    .isLength({ min: 1, max: 120 })
    .withMessage('Each choice_text must be 1 to 120 characters.'),
  body('choices.*.is_correct')
    .isBoolean()
    .withMessage('Each choice needs a boolean is_correct value.'),
];

const updateQuestionRules = [
  questionSetIdRule,
  questionIdRule,
  body('question_text')
    .optional()
    .isString()
    .withMessage('question_text must be text.')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('question_text cannot be empty.'),
  body('question_type')
    .optional()
    .isIn(['multiple_choice', 'true_false'])
    .withMessage('question_type must be multiple_choice or true_false.'),
  body('difficulty_level')
    .optional()
    .isInt({ min: 1, max: 32767 })
    .withMessage('difficulty_level must be a positive small integer.')
    .bail()
    .toInt(),
  body('time_limit_sec')
    .optional()
    .isInt({ min: 1, max: 32767 })
    .withMessage('time_limit_sec must be a positive small integer.')
    .bail()
    .toInt(),
  body('choices')
    .optional()
    .isArray({ min: 2 })
    .withMessage('choices must contain at least two choices.')
    .bail()
    .custom((choices, { req }) => {
      const allValid = choices.every(
        (choice) =>
          choice &&
          typeof choice.choice_text === 'string' &&
          choice.choice_text.trim().length >= 1 &&
          choice.choice_text.trim().length <= 120 &&
          typeof choice.is_correct === 'boolean'
      );
      const correctCount = choices.filter(
        (choice) => choice && choice.is_correct === true
      ).length;

      if (!allValid || correctCount !== 1) return false;
      if (req.body.question_type === 'true_false' && choices.length !== 2) {
        return false;
      }

      return true;
    })
    .withMessage('choices need valid text and exactly one correct choice.'),
];

module.exports = {
  questionSetIdRule,
  questionIdRule,
  questionListRules,
  createQuestionRules,
  updateQuestionRules,
};