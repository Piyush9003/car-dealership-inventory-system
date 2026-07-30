import { useState, useEffect } from 'react';

const CATEGORIES = ['Sedan', 'SUV', 'Truck', 'Coupe', 'Convertible', 'Van'];

const emptyForm = { make: '', model: '', category: 'Sedan', price: '', quantity: '' };

/**
 * Add/edit form for a vehicle, rendered as an overlay. Pass `vehicle` to
 * pre-fill for editing; omit it (or pass null) to add a new vehicle.
 */
export default function VehicleForm({ vehicle, onSubmit, onClose }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (vehicle) {
      setForm({
        make: vehicle.make,
        model: vehicle.model,
        category: vehicle.category,
        price: vehicle.price,
        quantity: vehicle.quantity,
      });
    } else {
      setForm(emptyForm);
    }
  }, [vehicle]);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.make.trim() || !form.model.trim()) {
      setError('Make and model are required.');
      return;
    }
    if (Number(form.price) <= 0) {
      setError('Price must be greater than zero.');
      return;
    }
    if (Number(form.quantity) < 0) {
      setError('Quantity cannot be negative.');
      return;
    }
    setError(null);
    onSubmit({
      ...form,
      price: Number(form.price),
      quantity: Number(form.quantity),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/80 p-4">
      <div className="w-full max-w-md rounded-lg border border-line bg-panel p-6">
        <h2 className="mb-4 text-lg text-showroom">
          {vehicle ? 'Edit vehicle' : 'Add vehicle'}
        </h2>

        {error && (
          <p className="mb-3 rounded bg-racing/10 px-3 py-2 text-sm text-racing">{error}</p>
        )}

        <form onSubmit={submit} className="flex flex-col gap-3">
          <label className="text-xs uppercase tracking-wide text-showroom/60">
            Make
            <input
              value={form.make}
              onChange={update('make')}
              className="mt-1 w-full rounded border border-line bg-charcoal px-3 py-2 text-sm text-showroom"
            />
          </label>

          <label className="text-xs uppercase tracking-wide text-showroom/60">
            Model
            <input
              value={form.model}
              onChange={update('model')}
              className="mt-1 w-full rounded border border-line bg-charcoal px-3 py-2 text-sm text-showroom"
            />
          </label>

          <label className="text-xs uppercase tracking-wide text-showroom/60">
            Category
            <select
              value={form.category}
              onChange={update('category')}
              className="mt-1 w-full rounded border border-line bg-charcoal px-3 py-2 text-sm text-showroom"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>

          <div className="flex gap-3">
            <label className="flex-1 text-xs uppercase tracking-wide text-showroom/60">
              Price (USD)
              <input
                type="number"
                min="0"
                value={form.price}
                onChange={update('price')}
                className="mt-1 w-full rounded border border-line bg-charcoal px-3 py-2 text-sm text-showroom"
              />
            </label>
            <label className="flex-1 text-xs uppercase tracking-wide text-showroom/60">
              Quantity
              <input
                type="number"
                min="0"
                value={form.quantity}
                onChange={update('quantity')}
                className="mt-1 w-full rounded border border-line bg-charcoal px-3 py-2 text-sm text-showroom"
              />
            </label>
          </div>

          <div className="mt-2 flex gap-2">
            <button
              type="submit"
              className="flex-1 rounded bg-racing py-2 font-display text-sm uppercase tracking-wide text-showroom hover:bg-racing-dark"
            >
              {vehicle ? 'Save changes' : 'Add vehicle'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-line px-4 py-2 font-display text-sm uppercase tracking-wide text-showroom/70 hover:border-showroom"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
