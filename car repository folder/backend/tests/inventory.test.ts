import request from 'supertest';
import { freshApp, registerAndLogin } from './testHelpers';

const sampleVehicle = {
  make: 'Mazda',
  model: 'CX-5',
  category: 'SUV',
  price: 31000,
  quantity: 2,
};

describe('POST /api/vehicles/:id/purchase', () => {
  it('decreases quantity by 1 on purchase', async () => {
    const app = freshApp();
    const { token } = await registerAndLogin(app);
    const auth = { Authorization: `Bearer ${token}` };

    const created = await request(app).post('/api/vehicles').set(auth).send(sampleVehicle);
    const res = await request(app).post(`/api/vehicles/${created.body.id}/purchase`).set(auth);

    expect(res.status).toBe(200);
    expect(res.body.quantity).toBe(1);
  });

  it('rejects a purchase when quantity is already zero', async () => {
    const app = freshApp();
    const { token } = await registerAndLogin(app);
    const auth = { Authorization: `Bearer ${token}` };

    const created = await request(app).post('/api/vehicles').set(auth).send({ ...sampleVehicle, quantity: 1 });
    await request(app).post(`/api/vehicles/${created.body.id}/purchase`).set(auth); // quantity -> 0

    const res = await request(app).post(`/api/vehicles/${created.body.id}/purchase`).set(auth);
    expect(res.status).toBe(409);
  });

  it('returns 404 when purchasing a vehicle that does not exist', async () => {
    const app = freshApp();
    const { token } = await registerAndLogin(app);
    const res = await request(app)
      .post('/api/vehicles/9999/purchase')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/vehicles/:id/restock', () => {
  it('rejects restock from a non-admin user', async () => {
    const app = freshApp();
    const { token } = await registerAndLogin(app, { role: 'customer' });
    const auth = { Authorization: `Bearer ${token}` };

    const created = await request(app).post('/api/vehicles').set(auth).send(sampleVehicle);
    const res = await request(app)
      .post(`/api/vehicles/${created.body.id}/restock`)
      .set(auth)
      .send({ quantity: 3 });

    expect(res.status).toBe(403);
  });

  it('increases quantity by the given amount for an admin user', async () => {
    const app = freshApp();
    const { token: adminToken } = await registerAndLogin(app, { role: 'admin' });
    const auth = { Authorization: `Bearer ${adminToken}` };

    const created = await request(app).post('/api/vehicles').set(auth).send(sampleVehicle);
    const res = await request(app)
      .post(`/api/vehicles/${created.body.id}/restock`)
      .set(auth)
      .send({ quantity: 3 });

    expect(res.status).toBe(200);
    expect(res.body.quantity).toBe(5); // 2 + 3
  });

  it('rejects a non-positive restock quantity', async () => {
    const app = freshApp();
    const { token: adminToken } = await registerAndLogin(app, { role: 'admin' });
    const auth = { Authorization: `Bearer ${adminToken}` };

    const created = await request(app).post('/api/vehicles').set(auth).send(sampleVehicle);
    const res = await request(app)
      .post(`/api/vehicles/${created.body.id}/restock`)
      .set(auth)
      .send({ quantity: 0 });

    expect(res.status).toBe(400);
  });
});
