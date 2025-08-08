const request = require('supertest');
const app = require('../src/app');

describe('Stats API', () => {
  it('returns total and averagePrice', async () => {
    const res = await request(app).get('/api/stats');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('total');
    expect(res.body).toHaveProperty('averagePrice');
    expect(typeof res.body.total).toBe('number');
    expect(typeof res.body.averagePrice).toBe('number');
  });

  it('caches results between requests (same values)', async () => {
    const res1 = await request(app).get('/api/stats');
    const res2 = await request(app).get('/api/stats');
    expect(res2.body).toEqual(res1.body);
  });
});
