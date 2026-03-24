const express = require('express');
const config = require('./config');
require('./db')();
const authRouter = require('./routes/auth');
const statusRouter = require('./routes/status');
const profileRouter = require('./routes/profiles');

const app = express();

app.use(express.json());

app.use('/', authRouter);
app.use('/', statusRouter);
app.use('/profiles', profileRouter);

app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
});

module.exports = app;
