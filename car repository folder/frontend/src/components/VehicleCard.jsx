import { useState } from 'react';

const currency = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

/**
 * Displays a single vehicle as a "showroom window card": category badge,
 * make/model as the headline, price and stock as gauge-style numerals.
 */
export default function VehicleCard({ vehicle, isAdmin, onPurchase, onRestock, onEdit, onDelete }) {
  const [restockQty, setRestockQty] = useState(1);
  const outOfStock = vehicle.quantity <= 0;
  const lowStock = vehicle.quantity > 0 && vehicle.quantity <= 2;

  return (
    <article className="flex flex-col justify-between rounded-lg border border-line bg-panel p-5 transition hover:border-steel">
      <div>
        <div className="mb-2 flex items-start justify-between">
          <span className="rounded bg-steel/20 px-2 py-0.5 font-display text-xs uppercase tracking-wide text-steel">
            {vehicle.category}
          </span>
          {outOfStock && (
            <span className="rounded bg-racing/20 px-2 py-0.5 font-display text-xs uppercase tracking-wide text-racing">
              Sold out
            </span>
          )}
          {lowStock && (
            <span className="rounded bg-amber/20 px-2 py-0.5 font-display text-xs uppercase tracking-wide text-amber">
              Low stock
            </span>
          )}
        </div>

        <h3 className="text-xl text-showroom">
          {vehicle.make} <span className="text-showroom/70">{vehicle.model}</span>
        </h3>

        <div className="mt-3 flex items-baseline justify-between border-t border-line pt-3">
          <span className="gauge-number text-2xl font-semibold text-showroom">
            {currency(vehicle.price)}
          </span>
          <span className="gauge-number text-sm text-showroom/60">
            Qty: {vehicle.quantity}
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <button
          onClick={() => onPurchase(vehicle.id)}
          disabled={outOfStock}
          className="w-full rounded bg-racing py-2 font-display text-sm uppercase tracking-wide text-showroom transition hover:bg-racing-dark disabled:cursor-not-allowed disabled:bg-line disabled:text-showroom/40"
        >
          {outOfStock ? 'Unavailable' : 'Purchase'}
        </button>

        {isAdmin && (
          <div className="flex flex-col gap-2 border-t border-line pt-2">
            <div className="flex gap-2">
              <input
                type="number"
                min="1"
                value={restockQty}
                onChange={(e) => setRestockQty(Number(e.target.value))}
                className="w-16 rounded border border-line bg-charcoal px-2 py-1 text-sm text-showroom"
                aria-label={`Restock quantity for ${vehicle.make} ${vehicle.model}`}
              />
              <button
                onClick={() => onRestock(vehicle.id, restockQty)}
                className="flex-1 rounded border border-steel py-1 font-display text-xs uppercase tracking-wide text-steel hover:bg-steel/10"
              >
                Restock
              </button>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onEdit(vehicle)}
                className="flex-1 rounded border border-line py-1 font-display text-xs uppercase tracking-wide text-showroom/80 hover:border-showroom"
              >
                Edit
              </button>
              <button
                onClick={() => onDelete(vehicle.id)}
                className="flex-1 rounded border border-racing/50 py-1 font-display text-xs uppercase tracking-wide text-racing hover:bg-racing/10"
              >
                Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
