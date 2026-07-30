import { Request, Response } from 'express';
import { userRepository } from '../models/userRepository';
import { hashPassword, comparePassword } from '../utils/password';
import { signToken } from '../utils/jwt';

function toPublicUser(user: { id: number; name: string; email: string; role: string }) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export function register(req: Request, res: Response): void {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    res.status(400).json({ message: 'Name, email, and password are required.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ message: 'Password must be at least 8 characters.' });
    return;
  }
  if (userRepository.findByEmail(email)) {
    res.status(409).json({ message: 'An account with that email already exists.' });
    return;
  }

  // `role` is only honored here for seeding/demo convenience; a real
  // production system would gate admin creation behind a separate,
  // already-authenticated admin-only endpoint.
  const safeRole = role === 'admin' ? 'admin' : 'customer';
  const user = userRepository.create(name, email, hashPassword(password), safeRole);
  const token = signToken({ userId: user.id, role: user.role });

  res.status(201).json({ token, user: toPublicUser(user) });
}

export function login(req: Request, res: Response): void {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ message: 'Email and password are required.' });
    return;
  }

  const user = userRepository.findByEmail(email);
  if (!user || !comparePassword(password, user.password_hash)) {
    res.status(401).json({ message: 'Invalid email or password.' });
    return;
  }

  const token = signToken({ userId: user.id, role: user.role });
  res.status(200).json({ token, user: toPublicUser(user) });
}
