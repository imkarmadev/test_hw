const express = require('express');
const config = require('./config');
const authRouter = require('./routes/auth');
const statusRouter = require('./routes/status');

const app = express();

app.use(express.json());

app.use('/', authRouter);
app.use('/', statusRouter);

app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
});

module.exports = app;
