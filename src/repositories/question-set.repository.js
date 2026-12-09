const { Op } = require('sequelize');
const {
  QuestionSet,
  Question,
  QuestionChoice,
  Session,
} = require('../models');
const { toOffset, envelope } = require('../utils/paginate');

async function findAllByUserId(
  userId,
  { page = 1, limit = 10, sort = 'created_at', order = 'desc', q } = {}
) {
  const where = { user_id: userId };

  if (q) {
    where[Op.or] = [
      { title: { [Op.iLike]: `%${q}%` } },
      { description: { [Op.iLike]: `%${q}%` } },
      { subject: { [Op.iLike]: `%${q}%` } },
    ];
  }

  const { rows, count } = await QuestionSet.findAndCountAll({
    where,
    order: [[sort, order.toUpperCase()]],
    ...toOffset({ page, limit }),
  });

  return envelope(rows, count, { page, limit });
}

function findById(questionSetId, { includeQuestions = false } = {}) {
  const options = {};

  if (includeQuestions) {
    options.include = [
      {
        model: Question,
        as: 'questions',
        include: [
          {
            model: QuestionChoice,
            as: 'choices',
          },
        ],
      },
    ];

    options.order = [
      [{ model: Question, as: 'questions' }, 'question_id', 'ASC'],
      [
        { model: Question, as: 'questions' },
        { model: QuestionChoice, as: 'choices' },
        'choice_index',
        'ASC',
      ],
    ];
  }

  return QuestionSet.findByPk(questionSetId, options);
}

function create(values) {
  return QuestionSet.create(values);
}

async function update(questionSet, values) {
  await questionSet.update(values);
  return questionSet;
}

function remove(questionSet) {
  return questionSet.destroy();
}

function hasSessions(questionSetId) {
  return Session.count({ where: { question_set_id: questionSetId } }).then(
    (count) => count > 0
  );
}

module.exports = {
  findAllByUserId,
  findById,
  create,
  update,
  remove,
  hasSessions,
};