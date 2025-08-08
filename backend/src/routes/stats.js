// src/routes/stats.js
const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const { mean } = require('../utils/stats'); // now actually use the util

const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

let cache = {
  itemsMtimeMs: 0,
  stats: null,
};

async function loadItems() {
  const stats = await fs.stat(DATA_PATH);
  const needReload = cache.itemsMtimeMs !== stats.mtimeMs;

  if (needReload) {
    const raw = await fs.readFile(DATA_PATH, 'utf8');
    const items = JSON.parse(raw);

    // compute new stats
    const prices = items.map((i) => Number(i.price) || 0);
    const computed = {
      total: items.length,
      averagePrice: prices.length ? mean(prices) : 0,
    };

    cache = { itemsMtimeMs: stats.mtimeMs, stats: computed };
  }

  return cache.stats;
}

// GET /api/stats
router.get('/', async (req, res, next) => {
  try {
    const stats = await loadItems();
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
