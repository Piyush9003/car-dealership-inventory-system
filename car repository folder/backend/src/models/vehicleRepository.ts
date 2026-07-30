import { db } from '../db/database';

export interface Vehicle {
  id: number;
  make: string;
  model: string;
  category: string;
  price: number;
  quantity: number;
}

export interface VehicleInput {
  make: string;
  model: string;
  category: string;
  price: number;
  quantity: number;
}

export interface VehicleSearchFilters {
  make?: string;
  model?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
}

export const vehicleRepository = {
  create(input: VehicleInput): Vehicle {
    const stmt = db.prepare(
      'INSERT INTO vehicles (make, model, category, price, quantity) VALUES (?, ?, ?, ?, ?)'
    );
    const info = stmt.run(input.make, input.model, input.category, input.price, input.quantity);
    return this.findById(info.lastInsertRowid as number)!;
  },

  findAll(): Vehicle[] {
    return db.prepare('SELECT * FROM vehicles ORDER BY id').all() as Vehicle[];
  },

  findById(id: number): Vehicle | undefined {
    return db.prepare('SELECT * FROM vehicles WHERE id = ?').get(id) as Vehicle | undefined;
  },

  /**
   * Builds a dynamic WHERE clause from whichever filters were supplied.
   * Any omitted filter is simply not part of the query, so callers can
   * mix and match make/model/category/price range freely.
   */
  search(filters: VehicleSearchFilters): Vehicle[] {
    const clauses: string[] = [];
    const params: (string | number)[] = [];

    if (filters.make) {
      clauses.push('make LIKE ?');
      params.push(`%${filters.make}%`);
    }
    if (filters.model) {
      clauses.push('model LIKE ?');
      params.push(`%${filters.model}%`);
    }
    if (filters.category) {
      clauses.push('category = ?');
      params.push(filters.category);
    }
    if (filters.minPrice !== undefined) {
      clauses.push('price >= ?');
      params.push(filters.minPrice);
    }
    if (filters.maxPrice !== undefined) {
      clauses.push('price <= ?');
      params.push(filters.maxPrice);
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    return db.prepare(`SELECT * FROM vehicles ${where} ORDER BY id`).all(...params) as Vehicle[];
  },

  update(id: number, input: Partial<VehicleInput>): Vehicle | undefined {
    const existing = this.findById(id);
    if (!existing) return undefined;

    const merged = { ...existing, ...input };
    db.prepare(
      'UPDATE vehicles SET make = ?, model = ?, category = ?, price = ?, quantity = ? WHERE id = ?'
    ).run(merged.make, merged.model, merged.category, merged.price, merged.quantity, id);

    return this.findById(id);
  },

  delete(id: number): boolean {
    const info = db.prepare('DELETE FROM vehicles WHERE id = ?').run(id);
    return info.changes > 0;
  },

  /** Decrements quantity by 1. Returns undefined if not found or already at 0. */
  decrementQuantity(id: number): Vehicle | undefined {
    const vehicle = this.findById(id);
    if (!vehicle || vehicle.quantity <= 0) return undefined;
    db.prepare('UPDATE vehicles SET quantity = quantity - 1 WHERE id = ?').run(id);
    return this.findById(id);
  },

  incrementQuantity(id: number, amount: number): Vehicle | undefined {
    const vehicle = this.findById(id);
    if (!vehicle) return undefined;
    db.prepare('UPDATE vehicles SET quantity = quantity + ? WHERE id = ?').run(amount, id);
    return this.findById(id);
  },
};
