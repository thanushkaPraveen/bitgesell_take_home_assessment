// src/app.js
const express = require('express');
const cors = require('cors');
const itemsRouter = require('./routes/items');
const statsRouter = require('./routes/stats');
const logger = require('./middleware/logger');
const { getCookie, notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());
app.use(logger);

if (process.env.NODE_ENV !== 'test') {
  app.use(getCookie);
}

app.use('/api/items', itemsRouter);
app.use('/api/stats', statsRouter);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
