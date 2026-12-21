import request from 'supertest';
import app from '../src/app';

describe('Health Check & Common Middleware', () => {
  it('GET /api/v1/health should return 200 and standardized ApiResponse payload', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('AssetOps API is healthy and running.');
    expect(res.body.data).toMatchObject({
      status: 'ok',
      service: 'assetops-backend',
      database: {
        status: expect.any(String),
      },
    });
    expect(typeof res.body.data.uptimeSeconds).toBe('number');
    expect(typeof res.body.data.timestamp).toBe('string');
  });

  it('GET /api/v1/unknown-route should return 404 with standardized error response', async () => {
    const res = await request(app).get('/api/v1/unknown-route');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Requested API endpoint does not exist.');
  });
});
