import { describe, it, expect } from 'bun:test';
import request from 'supertest';
import { app } from '../server/index.js';

describe('Sorath Dining Security & API Test Suite', () => {
  it('1. Health endpoint returns security headers (Helmet + X-Request-Id)', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.headers['x-request-id']).toBeTruthy();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  it('2. Rejects unauthorized CORS origin', async () => {
    const res = await request(app)
      .get('/api/health')
      .set('Origin', 'https://evil-attacker.example.com');
    expect(res.status).toBe(403);
  });

  it('3. Rejects malformed JSON payload', async () => {
    const res = await request(app)
      .post('/api/create-counter-order')
      .set('Content-Type', 'application/json')
      .send('{bad-json');
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/Malformed JSON/i);
  });

  it('4. Rejects invalid table number', async () => {
    const res = await request(app)
      .post('/api/create-counter-order')
      .send({
        tableNumber: '9999',
        items: [{ id: 'dish-1', name: 'Sorath Royal Kathiyawadi Thali', quantity: 1 }],
        customerName: 'Test Guest',
        customerPhone: '9876543210',
      });
    expect(res.status).toBe(400);
  });

  it('5. Rejects unknown menu item', async () => {
    const res = await request(app)
      .post('/api/create-counter-order')
      .send({
        tableNumber: '01',
        items: [{ id: 'fake-id', name: 'Nonexistent Dish', quantity: 1 }],
        customerName: 'Test Guest',
        customerPhone: '9876543210',
      });
    expect(res.status).toBe(400);
  });

  it('6. Rejects negative quantity', async () => {
    const res = await request(app)
      .post('/api/create-counter-order')
      .send({
        tableNumber: '01',
        items: [{ id: 'dish-1', name: 'Sorath Royal Kathiyawadi Thali', quantity: -2 }],
        customerName: 'Test Guest',
        customerPhone: '9876543210',
      });
    expect(res.status).toBe(400);
  });

  it('7. Rejects excessive quantity (> 50)', async () => {
    const res = await request(app)
      .post('/api/create-counter-order')
      .send({
        tableNumber: '01',
        items: [{ id: 'dish-1', name: 'Sorath Royal Kathiyawadi Thali', quantity: 999 }],
        customerName: 'Test Guest',
        customerPhone: '9876543210',
      });
    expect(res.status).toBe(400);
  });

  it('8. Rejects missing customer name or invalid phone', async () => {
    const res = await request(app)
      .post('/api/create-counter-order')
      .send({
        tableNumber: '01',
        items: [{ id: 'dish-1', name: 'Sorath Royal Kathiyawadi Thali', quantity: 1 }],
        customerName: 'A',
        customerPhone: '123',
      });
    expect(res.status).toBe(400);
  });

  it('9. Rejects /api/admin/staff without Authorization token', async () => {
    const res = await request(app)
      .post('/api/admin/staff')
      .send({ email: 'hacker@evil.com', password: 'Password123', fullName: 'Hacker', role: 'admin' });
    expect(res.status).toBe(401);
  });

  it('10. Rejects /api/orders/track/:orderId without tracking token', async () => {
    const res = await request(app).get('/api/orders/track/00000000-0000-0000-0000-000000000000');
    expect(res.status).toBe(401);
  });

  it('11. Rejects /api/payment-failed without trackingToken', async () => {
    const res = await request(app)
      .post('/api/payment-failed')
      .send({ orderId: '00000000-0000-0000-0000-000000000000', reason: 'tamper' });
    expect(res.status).toBe(403);
  });

  it('12. Rejects /api/verify-payment with missing fields', async () => {
    const res = await request(app)
      .post('/api/verify-payment')
      .send({ orderId: '123' });
    expect(res.status).toBe(400);
  });
});
