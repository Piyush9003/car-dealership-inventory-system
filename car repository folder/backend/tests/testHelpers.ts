import request from 'supertest';
import { Express } from 'express';
import { createApp } from '../src/app';
import { initSchema, resetDatabase } from '../src/db/database';

export function freshApp(): Express {
  initSchema();
  resetDatabase();
  return createApp();
}

export async function registerAndLogin(
  app: Express,
  overrides: Partial<{ name: string; email: string; password: string; role: string }> = {}
) {
  const payload = {
    name: 'Test User',
    email: `user${Date.now()}${Math.random()}@example.com`,
    password: 'password123',
    role: 'customer',
    ...overrides,
  };
  const res = await request(app).post('/api/auth/register').send(payload);
  return { token: res.body.token as string, user: res.body.user };
}
