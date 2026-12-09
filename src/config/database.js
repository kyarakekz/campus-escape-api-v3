// Database settings for BOTH the running API and sequelize-cli.
// Values come from .env - nothing secret is written in this file.
const env = require('./env');

// Jest uses a separate database so test setup can safely rebuild its schema.
const databaseName = env.nodeEnv === 'test' ? `${env.db.name}_test` : env.db.name;

const settings = {
  dialect: 'postgres',
  logging: false,
  // Track seeders in a table, the same way migrations are tracked,
  // so running "db:seed:all" twice does not insert the data twice.
  seederStorage: 'sequelize',
  pool: { max: 10, min: 0, idle: 10000 },
  ...(env.nodeEnv === 'production' && env.db.url
    ? { url: env.db.url }
    : {
        username: env.db.user,
        password: env.db.password,
        database: databaseName,
        host: env.db.host,
        port: env.db.port,
      }),
};

module.exports = {
  development: settings,
  test: settings,
  production: settings,
};
