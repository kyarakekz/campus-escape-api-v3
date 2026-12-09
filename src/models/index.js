// ONE Sequelize instance (one connection pool) for the whole API.
const { Sequelize, DataTypes } = require('sequelize');
const env = require('../config/env');
const dbConfig = require('../config/database')[env.nodeEnv];

const sequelize = dbConfig.url
  ? new Sequelize(dbConfig.url, dbConfig)
  : new Sequelize(
      dbConfig.database,
      dbConfig.username,
      dbConfig.password,
      dbConfig
    );

// Load the models.
const User = require('./user')(sequelize, DataTypes);
const QuestionSet = require('./question-set')(sequelize, DataTypes);
const Question = require('./question')(sequelize, DataTypes);
const QuestionChoice = require('./question-choice')(sequelize, DataTypes);
const Session = require('./session')(sequelize, DataTypes);
const Seat = require('./seat')(sequelize, DataTypes);
const Answer = require('./answer')(sequelize, DataTypes);

// Relationships from the Campus Escape schema.
User.hasMany(QuestionSet, { foreignKey: 'user_id', as: 'questionSets' });
QuestionSet.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

QuestionSet.hasMany(Question, { foreignKey: 'question_set_id', as: 'questions' });
Question.belongsTo(QuestionSet, { foreignKey: 'question_set_id', as: 'questionSet' });

Question.hasMany(QuestionChoice, { foreignKey: 'question_id', as: 'choices' });
QuestionChoice.belongsTo(Question, { foreignKey: 'question_id', as: 'question' });

QuestionSet.hasMany(Session, { foreignKey: 'question_set_id', as: 'sessions' });
Session.belongsTo(QuestionSet, { foreignKey: 'question_set_id', as: 'questionSet' });

Session.hasMany(Seat, { foreignKey: 'session_id', as: 'seats' });
Seat.belongsTo(Session, { foreignKey: 'session_id', as: 'session' });

User.hasMany(Seat, { foreignKey: 'user_id', as: 'seats' });
Seat.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Seat.hasMany(Answer, { foreignKey: 'seat_id', as: 'answers' });
Answer.belongsTo(Seat, { foreignKey: 'seat_id', as: 'seat' });
Question.hasMany(Answer, { foreignKey: 'question_id', as: 'answers', constraints: false });

module.exports = {
  sequelize,
  Sequelize,
  DataTypes,
  User,
  QuestionSet,
  Question,
  QuestionChoice,
  Session,
  Seat,
  Answer,
};
