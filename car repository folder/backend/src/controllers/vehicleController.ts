import { Request, Response } from 'express';
import { vehicleRepository } from '../models/vehicleRepository';

function validateVehiclePayload(body: any): string | null {
  const { make, model, category, price, quantity } = body;
  if (!make || !model || !category) return 'make, model, and category are required.';
  if (typeof price !== 'number' || price <= 0) return 'price must be a positive number.';
  if (typeof quantity !== 'number' || quantity < 0) return 'quantity must be zero or greater.';
  return null;
}

export function createVehicle(req: Request, res: Response): void {
  const error = validateVehiclePayload(req.body);
  if (error) {
    res.status(400).json({ message: error });
    return;
  }
  const vehicle = vehicleRepository.create(req.body);
  res.status(201).json(vehicle);
}

export function listVehicles(_req: Request, res: Response): void {
  res.status(200).json(vehicleRepository.findAll());
}

export function searchVehicles(req: Request, res: Response): void {
  const { make, model, category, minPrice, maxPrice } = req.query;
  const results = vehicleRepository.search({
    make: make as string | undefined,
    model: model as string | undefined,
    category: category as string | undefined,
    minPrice: minPrice !== undefined ? Number(minPrice) : undefined,
    maxPrice: maxPrice !== undefined ? Number(maxPrice) : undefined,
  });
  res.status(200).json(results);
}

export function updateVehicleById(req: Request, res: Response): void {
  const id = Number(req.params.id);
  const existing = vehicleRepository.findById(id);
  if (!existing) {
    res.status(404).json({ message: 'Vehicle not found.' });
    return;
  }

  const merged = { ...existing, ...req.body };
  const error = validateVehiclePayload(merged);
  if (error) {
    res.status(400).json({ message: error });
    return;
  }

  const updated = vehicleRepository.update(id, req.body);
  res.status(200).json(updated);
}

export function deleteVehicleById(req: Request, res: Response): void {
  const id = Number(req.params.id);
  const deleted = vehicleRepository.delete(id);
  if (!deleted) {
    res.status(404).json({ message: 'Vehicle not found.' });
    return;
  }
  res.status(204).send();
}

export function purchaseVehicleById(req: Request, res: Response): void {
  const id = Number(req.params.id);
  const vehicle = vehicleRepository.findById(id);
  if (!vehicle) {
    res.status(404).json({ message: 'Vehicle not found.' });
    return;
  }
  if (vehicle.quantity <= 0) {
    res.status(409).json({ message: 'This vehicle is out of stock.' });
    return;
  }
  const updated = vehicleRepository.decrementQuantity(id);
  res.status(200).json(updated);
}

export function restockVehicleById(req: Request, res: Response): void {
  const id = Number(req.params.id);
  const { quantity } = req.body;

  if (typeof quantity !== 'number' || quantity <= 0) {
    res.status(400).json({ message: 'quantity must be a positive number.' });
    return;
  }

  const vehicle = vehicleRepository.findById(id);
  if (!vehicle) {
    res.status(404).json({ message: 'Vehicle not found.' });
    return;
  }

  const updated = vehicleRepository.incrementQuantity(id, quantity);
  res.status(200).json(updated);
}
