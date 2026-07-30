import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import {
  fetchVehicles,
  searchVehicles,
  purchaseVehicle,
  restockVehicle,
  createVehicle,
  updateVehicle,
  deleteVehicle,
} from '../api/client';
import Navbar from '../components/Navbar.jsx';
import SearchFilters from '../components/SearchFilters.jsx';
import VehicleCard from '../components/VehicleCard.jsx';
import VehicleForm from '../components/VehicleForm.jsx';

export default function Dashboard() {
  const { isAdmin } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await fetchVehicles();
      setVehicles(data);
    } catch (err) {
      setError('Could not load inventory. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSearch = async (filters) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await searchVehicles(filters);
      setVehicles(data);
    } catch (err) {
      setError('Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (id) => {
    // Optimistic update so the UI feels immediate; rolled back on error.
    const prior = vehicles;
    setVehicles((vs) => vs.map((v) => (v.id === id ? { ...v, quantity: v.quantity - 1 } : v)));
    try {
      await purchaseVehicle(id);
    } catch (err) {
      setVehicles(prior);
      setError(err.response?.data?.message || 'Purchase failed.');
    }
  };

  const handleRestock = async (id, quantity) => {
    try {
      const { data } = await restockVehicle(id, quantity);
      setVehicles((vs) => vs.map((v) => (v.id === id ? data : v)));
    } catch (err) {
      setError(err.response?.data?.message || 'Restock failed.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this vehicle from inventory?')) return;
    try {
      await deleteVehicle(id);
      setVehicles((vs) => vs.filter((v) => v.id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed.');
    }
  };

  const openAddForm = () => {
    setEditingVehicle(null);
    setFormOpen(true);
  };

  const openEditForm = (vehicle) => {
    setEditingVehicle(vehicle);
    setFormOpen(true);
  };

  const handleFormSubmit = async (payload) => {
    try {
      if (editingVehicle) {
        const { data } = await updateVehicle(editingVehicle.id, payload);
        setVehicles((vs) => vs.map((v) => (v.id === editingVehicle.id ? data : v)));
      } else {
        const { data } = await createVehicle(payload);
        setVehicles((vs) => [...vs, data]);
      }
      setFormOpen(false);
      setEditingVehicle(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save vehicle.');
    }
  };

  const totalInStock = vehicles.reduce((sum, v) => sum + v.quantity, 0);

  return (
    <div className="min-h-screen">
      <Navbar totalInStock={totalInStock} />

      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl text-showroom">Inventory</h1>
          {isAdmin && (
            <button
              onClick={openAddForm}
              className="rounded bg-racing px-4 py-2 font-display text-sm uppercase tracking-wide text-showroom hover:bg-racing-dark"
            >
              + Add vehicle
            </button>
          )}
        </div>

        <SearchFilters onSearch={handleSearch} onReset={loadAll} />

        {error && (
          <p className="mb-4 rounded bg-racing/10 px-3 py-2 text-sm text-racing">{error}</p>
        )}

        {loading ? (
          <p className="text-showroom/60">Loading inventory…</p>
        ) : vehicles.length === 0 ? (
          <div className="rounded-lg border border-dashed border-line py-16 text-center">
            <p className="font-display text-lg uppercase tracking-wide text-showroom/60">
              No vehicles match this search
            </p>
            <p className="mt-1 text-sm text-showroom/40">Try adjusting or resetting the filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                isAdmin={isAdmin}
                onPurchase={handlePurchase}
                onRestock={handleRestock}
                onEdit={openEditForm}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </main>

      {formOpen && (
        <VehicleForm
          vehicle={editingVehicle}
          onSubmit={handleFormSubmit}
          onClose={() => setFormOpen(false)}
        />
      )}
    </div>
  );
}
