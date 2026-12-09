module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'Answer',
    {
      answer_id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true, allowNull: false },
      seat_id: { type: DataTypes.BIGINT, allowNull: false },
      question_id: { type: DataTypes.BIGINT, allowNull: false },
      choice_index: { type: DataTypes.SMALLINT, allowNull: false },
      is_correct: { type: DataTypes.BOOLEAN, allowNull: false },
      answered_at: { type: DataTypes.DATE, allowNull: false },
    },
    { tableName: 'answers', timestamps: false }
  );
