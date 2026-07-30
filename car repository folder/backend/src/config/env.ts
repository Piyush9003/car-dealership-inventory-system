import dotenv from 'dotenv';

dotenv.config();

// NODE_ENV=test uses its own SQLite file so test runs never touch dev data,
// and each test file wipes/reseeds it — this is a real SQLite database on
// disk, not an in-memory array standing in for one.
const isTest = process.env.NODE_ENV === 'test';

export const env = {
  port: Number(process.env.PORT) || 4000,
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-do-not-use-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '2h',
  databaseFile: isTest
    ? './data/test.db'
    : process.env.DATABASE_FILE || './data/dealership.db',
};
