const { Op } = require('sequelize');
const { Question, QuestionChoice, sequelize } = require('../models');
const { toOffset, envelope } = require('../utils/paginate');

const choicesInclude = {
  model: QuestionChoice,
  as: 'choices',
  attributes: ['question_id', 'choice_index', 'choice_text'],
};

async function findAllByQuestionSetId(
  questionSetId,
  { page = 1, limit = 10, sort = 'question_id', order = 'asc', q } = {}
) {
  const where = { question_set_id: questionSetId };

  if (q) {
    where.question_text = { [Op.iLike]: `%${q}%` };
  }

  const { rows, count } = await Question.findAndCountAll({
    where,
    include: [choicesInclude],
    distinct: true,
    order: [
      [sort, order.toUpperCase()],
      [{ model: QuestionChoice, as: 'choices' }, 'choice_index', 'ASC'],
    ],
    ...toOffset({ page, limit }),
  });

  for (const question of rows) {
    question.choices.sort((a, b) => a.choice_index - b.choice_index);
  }

  return envelope(rows, count, { page, limit });
}

function findByIdAndQuestionSetId(questionId, questionSetId, options = {}) {
  return Question.findOne({
    where: { question_id: questionId, question_set_id: questionSetId },
    include: [choicesInclude],
    order: [
      ['question_id', 'ASC'],
      [{ model: QuestionChoice, as: 'choices' }, 'choice_index', 'ASC'],
    ],
    ...options,
  });
}

async function createWithChoices(questionSetId, values) {
  const { choices, ...questionValues } = values;
  const correctIndex = choices.findIndex((choice) => choice.is_correct);

  return sequelize.transaction(async (transaction) => {
    const question = await Question.create(
      {
        ...questionValues,
        question_set_id: questionSetId,
        correct_index: correctIndex,
      },
      { transaction }
    );

    await QuestionChoice.bulkCreate(
      choices.map((choice, choiceIndex) => ({
        question_id: question.question_id,
        choice_index: choiceIndex,
        choice_text: choice.choice_text,
      })),
      { transaction }
    );

    return findByIdAndQuestionSetId(
      question.question_id,
      questionSetId,
      { transaction }
    );
  });
}

async function updateWithChoices(question, values) {
  const { choices, ...questionValues } = values;

  return sequelize.transaction(async (transaction) => {
    await question.update(questionValues, { transaction });

    if (choices) {
      const correctIndex = choices.findIndex((choice) => choice.is_correct);

      await QuestionChoice.destroy({
        where: { question_id: question.question_id },
        transaction,
      });

      await question.update({ correct_index: correctIndex }, { transaction });

      await QuestionChoice.bulkCreate(
        choices.map((choice, choiceIndex) => ({
          question_id: question.question_id,
          choice_index: choiceIndex,
          choice_text: choice.choice_text,
        })),
        { transaction }
      );
    }

    return findByIdAndQuestionSetId(
      question.question_id,
      question.question_set_id,
      { transaction }
    );
  });
}

function remove(question) {
  return question.destroy();
}

module.exports = {
  findAllByQuestionSetId,
  findByIdAndQuestionSetId,
  createWithChoices,
  updateWithChoices,
  remove,
};