// config.js
require('dotenv').config(); // load .env once

module.exports = {
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  PORT: process.env.PORT || 3000,
  // you can add more environment variables here
};
