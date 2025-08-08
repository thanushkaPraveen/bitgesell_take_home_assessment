// tests/items.error.test.js
jest.mock('fs/promises', () => {
  const actual = jest.requireActual('fs/promises');
  return {
    ...actual,
    readFile: jest.fn(() => { throw Object.assign(new Error('boom'), { code: 'EACCES' }); }),
    stat: actual.stat,
  };
});
const request = require('supertest');
const app = require('../src/app');

it('handles read errors gracefully', async () => {
  const res = await request(app).get('/api/items');
  expect(res.status).toBe(500);
  expect(res.body).toHaveProperty('error');
});
