import { useState } from 'react';

const CATEGORIES = ['All', 'Sedan', 'SUV', 'Truck', 'Coupe', 'Convertible', 'Van'];

export default function SearchFilters({ onSearch, onReset }) {
  const [filters, setFilters] = useState({
    make: '',
    model: '',
    category: '',
    minPrice: '',
    maxPrice: '',
  });

  const update = (field) => (e) => setFilters((f) => ({ ...f, [field]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    // Only send fields that have a value, so an empty field doesn't
    // over-constrain the search on the backend.
    const cleaned = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== '' && v !== 'All')
    );
    onSearch(cleaned);
  };

  const reset = () => {
    setFilters({ make: '', model: '', category: '', minPrice: '', maxPrice: '' });
    onReset();
  };

  return (
    <form
      onSubmit={submit}
      className="mb-8 grid grid-cols-2 gap-3 rounded-lg border border-line bg-panel p-4 sm:grid-cols-3 lg:grid-cols-6"
    >
      <input
        placeholder="Make"
        value={filters.make}
        onChange={update('make')}
        className="rounded border border-line bg-charcoal px-3 py-2 text-sm text-showroom placeholder:text-showroom/40"
      />
      <input
        placeholder="Model"
        value={filters.model}
        onChange={update('model')}
        className="rounded border border-line bg-charcoal px-3 py-2 text-sm text-showroom placeholder:text-showroom/40"
      />
      <select
        value={filters.category}
        onChange={update('category')}
        className="rounded border border-line bg-charcoal px-3 py-2 text-sm text-showroom"
      >
        {CATEGORIES.map((c) => (
          <option key={c} value={c === 'All' ? '' : c}>
            {c}
          </option>
        ))}
      </select>
      <input
        type="number"
        placeholder="Min price"
        value={filters.minPrice}
        onChange={update('minPrice')}
        className="rounded border border-line bg-charcoal px-3 py-2 text-sm text-showroom placeholder:text-showroom/40"
      />
      <input
        type="number"
        placeholder="Max price"
        value={filters.maxPrice}
        onChange={update('maxPrice')}
        className="rounded border border-line bg-charcoal px-3 py-2 text-sm text-showroom placeholder:text-showroom/40"
      />
      <div className="flex gap-2">
        <button
          type="submit"
          className="flex-1 rounded bg-steel py-2 font-display text-xs uppercase tracking-wide text-showroom hover:bg-steel/80"
        >
          Search
        </button>
        <button
          type="button"
          onClick={reset}
          className="rounded border border-line px-3 py-2 font-display text-xs uppercase tracking-wide text-showroom/70 hover:border-showroom"
        >
          Reset
        </button>
      </div>
    </form>
  );
}
