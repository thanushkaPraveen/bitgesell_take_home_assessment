// src/routes/items.js
const express = require('express');
const fs = require('fs/promises');
const path = require('path');

const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

// ----- simple cache so we don't parse on every request unnecessarily -----
let cache = { items: null, mtimeMs: 0 };

// load items with mtime-aware cache
async function loadItems() {
  const stats = await fs.stat(DATA_PATH);
  if (!cache.items || stats.mtimeMs !== cache.mtimeMs) {
    const raw = await fs.readFile(DATA_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    cache = { items: parsed, mtimeMs: stats.mtimeMs };
  }
  return cache.items;
}

// persist items and bump cache
async function saveItems(items) {
  await fs.writeFile(DATA_PATH, JSON.stringify(items, null, 2), 'utf8');
  const stats = await fs.stat(DATA_PATH);
  cache = { items, mtimeMs: stats.mtimeMs };
}

// GET /api/items?q=&page=&limit=
router.get('/', async (req, res, next) => {
  try {
    const { q = '', page = '1', limit = '10' } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

    const data = await loadItems();

    // basic case-insensitive substring search on "name"
    const filtered = q
      ? data.filter((item) =>
          String(item.name || '').toLowerCase().includes(String(q).toLowerCase())
        )
      : data;

    const total = filtered.length;
    const start = (pageNum - 1) * pageSize;
    const results = filtered.slice(start, start + pageSize);

    res.json({
      results,
      meta: { total, page: pageNum, limit: pageSize, pages: Math.ceil(total / pageSize) },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/items/:id
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) {
      const error = new Error('Invalid ID');
      error.status = 400;
      throw error;
    }

    const data = await loadItems();
    const item = data.find((i) => i.id === id);
    if (!item) {
      const error = new Error('Item not found');
      error.status = 404;
      throw error;
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
});

// POST /api/items
router.post('/', async (req, res, next) => {
  try {
    const { name, category, price } = req.body || {};

    // minimal validation
    if (!name || typeof name !== 'string') {
      const e = new Error('Field "name" is required (string).');
      e.status = 400;
      throw e;
    }
    if (!category || typeof category !== 'string') {
      const e = new Error('Field "category" is required (string).');
      e.status = 400;
      throw e;
    }
    const priceNum = Number(price);
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      const e = new Error('Field "price" must be a non-negative number.');
      e.status = 400;
      throw e;
    }

    const data = await loadItems();

    const newItem = {
      id: Date.now(), // simple ID; fine for demo
      name: name.trim(),
      category: category.trim(),
      price: priceNum,
    };

    data.push(newItem);
    await saveItems(data);

    res.status(201).json(newItem);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
