const path = require('node:path');
require('dotenv').config();

module.exports = {
  PORT: Number.parseInt(process.env.PORT, 10),
  HOST: process.env.HOST,
  JWT_SECRET: process.env.JWT_SECRET,
  DB_PATH: path.resolve(process.cwd(), process.env.DB_PATH),
  CORS_ORIGIN: process.env.CORS_ORIGIN,
  NODE_ENV: process.env.NODE_ENV
};
