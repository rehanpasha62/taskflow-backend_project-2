import request from 'supertest';
import { app } from '../src/setup/app.js';

describe('Health', () => {
  it('GET /health ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });
});
