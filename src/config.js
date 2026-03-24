const path = require('path');

module.exports = {
  port: 3000,
  jwtSecret: 'hw_api_secret_key',
  dbPath: path.join(__dirname, '..', 'data.db'),
};
