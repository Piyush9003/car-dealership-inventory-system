import request from 'supertest';
import { freshApp, registerAndLogin } from './testHelpers';

const sampleVehicle = {
  make: 'Toyota',
  model: 'Camry',
  category: 'Sedan',
  price: 28000,
  quantity: 5,
};

describe('POST /api/vehicles', () => {
  it('creates a vehicle for an authenticated user', async () => {
    const app = freshApp();
    const { token } = await registerAndLogin(app);

    const res = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${token}`)
      .send(sampleVehicle);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject(sampleVehicle);
    expect(res.body.id).toEqual(expect.any(Number));
  });

  it('rejects a vehicle missing required fields', async () => {
    const app = freshApp();
    const { token } = await registerAndLogin(app);

    const res = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${token}`)
      .send({ make: 'Toyota' });

    expect(res.status).toBe(400);
  });

  it('rejects a non-positive price', async () => {
    const app = freshApp();
    const { token } = await registerAndLogin(app);

    const res = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...sampleVehicle, price: 0 });

    expect(res.status).toBe(400);
  });
});

describe('GET /api/vehicles', () => {
  it('lists all vehicles', async () => {
    const app = freshApp();
    const { token } = await registerAndLogin(app);
    await request(app).post('/api/vehicles').set('Authorization', `Bearer ${token}`).send(sampleVehicle);
    await request(app).post('/api/vehicles').set('Authorization', `Bearer ${token}`).send({
      ...sampleVehicle, make: 'Honda', model: 'Civic',
    });

    const res = await request(app).get('/api/vehicles').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });
});

describe('GET /api/vehicles/search', () => {
  it('filters by make, category, and price range', async () => {
    const app = freshApp();
    const { token } = await registerAndLogin(app);
    const auth = { Authorization: `Bearer ${token}` };

    await request(app).post('/api/vehicles').set(auth).send(sampleVehicle); // Toyota Camry, 28000
    await request(app).post('/api/vehicles').set(auth).send({ ...sampleVehicle, make: 'Honda', model: 'Civic', price: 22000 });
    await request(app).post('/api/vehicles').set(auth).send({ ...sampleVehicle, make: 'Ford', model: 'Explorer', category: 'SUV', price: 38000 });

    const byMake = await request(app).get('/api/vehicles/search?make=Toyota').set(auth);
    expect(byMake.body).toHaveLength(1);
    expect(byMake.body[0].make).toBe('Toyota');

    const byCategory = await request(app).get('/api/vehicles/search?category=SUV').set(auth);
    expect(byCategory.body).toHaveLength(1);
    expect(byCategory.body[0].model).toBe('Explorer');

    const byPriceRange = await request(app).get('/api/vehicles/search?minPrice=25000&maxPrice=30000').set(auth);
    expect(byPriceRange.body).toHaveLength(1);
    expect(byPriceRange.body[0].make).toBe('Toyota');

    const noMatches = await request(app).get('/api/vehicles/search?make=Tesla').set(auth);
    expect(noMatches.body).toHaveLength(0);
  });
});

describe('PUT /api/vehicles/:id', () => {
  it('updates a vehicle\u2019s details', async () => {
    const app = freshApp();
    const { token } = await registerAndLogin(app);
    const auth = { Authorization: `Bearer ${token}` };

    const created = await request(app).post('/api/vehicles').set(auth).send(sampleVehicle);
    const res = await request(app)
      .put(`/api/vehicles/${created.body.id}`)
      .set(auth)
      .send({ price: 26500 });

    expect(res.status).toBe(200);
    expect(res.body.price).toBe(26500);
    expect(res.body.make).toBe('Toyota'); // unchanged fields survive a partial update
  });

  it('returns 404 for a vehicle that does not exist', async () => {
    const app = freshApp();
    const { token } = await registerAndLogin(app);
    const res = await request(app)
      .put('/api/vehicles/9999')
      .set('Authorization', `Bearer ${token}`)
      .send({ price: 1000 });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/vehicles/:id', () => {
  it('rejects deletion from a non-admin user', async () => {
    const app = freshApp();
    const { token } = await registerAndLogin(app, { role: 'customer' });
    const created = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${token}`)
      .send(sampleVehicle);

    const res = await request(app)
      .delete(`/api/vehicles/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
  });

  it('allows deletion from an admin user', async () => {
    const app = freshApp();
    const { token: adminToken } = await registerAndLogin(app, { role: 'admin' });
    const created = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(sampleVehicle);

    const res = await request(app)
      .delete(`/api/vehicles/${created.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(204);

    const followUp = await request(app)
      .get('/api/vehicles')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(followUp.body).toHaveLength(0);
  });
});
