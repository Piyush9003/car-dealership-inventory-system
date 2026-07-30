import { db } from '../db/database';

export type Role = 'customer' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: Role;
}

export const userRepository = {
  create(name: string, email: string, passwordHash: string, role: Role = 'customer'): User {
    const stmt = db.prepare(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
    );
    const info = stmt.run(name, email, passwordHash, role);
    return this.findById(info.lastInsertRowid as number)!;
  },

  findByEmail(email: string): User | undefined {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email) as User | undefined;
  },

  findById(id: number): User | undefined {
    return db.prepare('SELECT * FROM users WHERE id = ?').get(id) as User | undefined;
  },
};
