const config = require('./config');
require('./db')();
const app = require('./app');

app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
});

module.exports = app;
