// tests/items.test.js
const request = require('supertest');
const app = require('../src/app'); 

describe('Items API', () => {
  it('should return all items with default pagination', async () => {
    const res = await request(app).get('/api/items');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('results');
    expect(Array.isArray(res.body.results)).toBe(true);
  });

  it('should filter items by search query', async () => {
    const res = await request(app).get('/api/items?q=Laptop');
    expect(res.status).toBe(200);
    expect(res.body.results.every(i => i.name.includes('Laptop'))).toBe(true);
  });

  it('should return 404 for a missing item by id', async () => {
    const res = await request(app).get('/api/items/999999');
    expect(res.status).toBe(404);
  });

  it('should create a new item with valid data', async () => {
    const newItem = {
      name: 'Test Item',
      category: 'Test Category',
      price: 100
    };
    const res = await request(app).post('/api/items').send(newItem);
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
  });

  it('should reject creating an item with invalid data', async () => {
    const res = await request(app).post('/api/items').send({});
    expect(res.status).toBe(400);
  });
});
