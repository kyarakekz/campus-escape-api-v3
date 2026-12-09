module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'Question',
    {
      question_id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      question_set_id: {
        type: DataTypes.BIGINT,
        allowNull: false,
      },
      question_text: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      question_type: {
        type: DataTypes.ENUM('multiple_choice', 'true_false'),
        allowNull: false,
      },
      difficulty_level: {
        type: DataTypes.SMALLINT,
        allowNull: false,
      },
      time_limit_sec: {
        type: DataTypes.SMALLINT,
        allowNull: false,
        defaultValue: 20,
      },
      correct_index: {
        type: DataTypes.SMALLINT,
        allowNull: false,
      },
    },
    {
      tableName: 'questions',
      timestamps: false,
    }
  );