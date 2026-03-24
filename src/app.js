const express = require('express');
const authRouter = require('./routes/auth');
const statusRouter = require('./routes/status');
const profileRouter = require('./routes/profiles');

const app = express();

app.use(express.json());

app.use('/', authRouter);
app.use('/', statusRouter);
app.use('/profiles', profileRouter);

module.exports = app;
