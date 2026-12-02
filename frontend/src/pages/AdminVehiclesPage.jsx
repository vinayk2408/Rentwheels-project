import React, { useState, useEffect } from 'react';
import { 
  Car, Plus, Edit2, Trash2, Search, Filter, 
  SlidersHorizontal, Check, X, Wrench, Shield, ArrowUpRight 
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function AdminVehiclesPage() {
  const { success, error } = useToast();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  // Form State
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState(2024);
  const [licensePlate, setLicensePlate] = useState('');
  const [category, setCategory] = useState('Sedan');
  const [transmission, setTransmission] = useState('Automatic');
  const [fuelType, setFuelType] = useState('Petrol');
  const [seats, setSeats] = useState(5);
  const [mileage, setMileage] = useState(0);
  const [dailyRate, setDailyRate] = useState(95);
  const [imageUrl, setImageUrl] = useState('');
  const [featuresStr, setFeaturesStr] = useState('Autopilot, Heated Seats, Bluetooth');
  const [vehicleStatus, setVehicleStatus] = useState('available');

  const [saving, setSaving] = useState(false);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const data = await api.getVehicles({ include_all_statuses: true });
      setVehicles(data);
    } catch (err) {
      error(err.message || 'Failed to fetch vehicles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const openAddModal = () => {
    setIsEditing(false);
    setCurrentId(null);
    setMake('');
    setModel('');
    setYear(2024);
    setLicensePlate('');
    setCategory('Sedan');
    setTransmission('Automatic');
    setFuelType('Petrol');
    setSeats(5);
    setMileage(0);
    setDailyRate(90);
    setImageUrl('https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1200&q=80');
    setFeaturesStr('GPS, Bluetooth, Leather Seats');
    setVehicleStatus('available');
    setModalOpen(true);
  };

  const openEditModal = (v) => {
    setIsEditing(true);
    setCurrentId(v.id);
    setMake(v.make);
    setModel(v.model);
    setYear(v.year);
    setLicensePlate(v.license_plate);
    setCategory(v.category);
    setTransmission(v.transmission);
    setFuelType(v.fuel_type);
    setSeats(v.seats);
    setMileage(v.mileage);
    setDailyRate(v.daily_rate);
    setImageUrl(v.image_url);
    setFeaturesStr(v.features ? v.features.join(', ') : '');
    setVehicleStatus(v.status);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const featArray = featuresStr.split(',').map((f) => f.trim()).filter(Boolean);
    const payload = {
      make,
      model,
      year: Number(year),
      license_plate: licensePlate.toUpperCase().trim(),
      category,
      transmission,
      fuel_type: fuelType,
      seats: Number(seats),
      mileage: Number(mileage),
      daily_rate: Number(dailyRate),
      image_url: imageUrl,
      features: featArray,
      status: vehicleStatus,
    };

    try {
      if (isEditing) {
        await api.adminUpdateVehicle(currentId, payload);
        success(`Vehicle ${make} ${model} updated successfully.`);
      } else {
        await api.adminCreateVehicle(payload);
        success(`New vehicle ${make} ${model} added to fleet!`);
      }
      setModalOpen(false);
      fetchVehicles();
    } catch (err) {
      error(err.message || 'Operation failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.adminSetVehicleStatus(id, newStatus);
      success(`Vehicle status changed to ${newStatus}.`);
      fetchVehicles();
    } catch (err) {
      error(err.message || 'Failed to update vehicle status.');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to remove "${name}" from the fleet database?`)) {
      return;
    }
    try {
      await api.adminDeleteVehicle(id);
      success('Vehicle removed successfully.');
      fetchVehicles();
    } catch (err) {
      error(err.message || 'Failed to delete vehicle.');
    }
  };

  // Filter list
  const filteredVehicles = vehicles.filter((v) => {
    const matchesSearch =
      v.make.toLowerCase().includes(search.toLowerCase()) ||
      v.model.toLowerCase().includes(search.toLowerCase()) ||
      v.license_plate.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || v.category === categoryFilter;
    const matchesStatus = statusFilter === 'All' || v.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Fleet Inventory Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Add new vehicles, update rental rates, and synchronize telematics statuses
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="px-5 py-2.5 rounded-xl bg-electric-600 hover:bg-electric-500 font-bold text-xs text-white shadow-glow flex items-center space-x-2 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Vehicle</span>
        </button>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by make, model, or license plate..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 font-medium focus:ring-2 focus:ring-electric-500 focus:outline-none"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>

        <div className="flex items-center space-x-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-700"
          >
            <option value="All">All Categories</option>
            <option value="Electric">Electric</option>
            <option value="Luxury">Luxury</option>
            <option value="SUV">SUV</option>
            <option value="Sports">Sports</option>
            <option value="Sedan">Sedan</option>
            <option value="Van">Van</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-700"
          >
            <option value="All">All Statuses</option>
            <option value="available">Available</option>
            <option value="rented">Rented</option>
            <option value="maintenance">Maintenance</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 bg-slate-100 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : filteredVehicles.length === 0 ? (
          <div className="text-center py-16 text-slate-400 text-sm">
            No fleet vehicles match the active filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-4">Vehicle</th>
                  <th className="py-3.5 px-4">Plate</th>
                  <th className="py-3.5 px-4">Class</th>
                  <th className="py-3.5 px-4">Powertrain</th>
                  <th className="py-3.5 px-4">Daily Rate</th>
                  <th className="py-3.5 px-4">Mileage</th>
                  <th className="py-3.5 px-4">Fleet Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredVehicles.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/70 transition-colors">
                    
                    {/* Vehicle Make/Model */}
                    <td className="py-3 px-4 font-semibold text-slate-900 flex items-center space-x-3">
                      <img
                        src={v.image_url}
                        alt={v.model}
                        className="w-12 h-9 object-cover rounded-lg border border-slate-200 flex-shrink-0"
                      />
                      <div>
                        <div className="font-bold">{v.year} {v.make} {v.model}</div>
                        <div className="text-[11px] text-slate-400">{v.seats} Seats • {v.transmission}</div>
                      </div>
                    </td>

                    {/* License Plate */}
                    <td className="py-3 px-4 font-mono font-bold text-slate-800">
                      <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
                        {v.license_plate}
                      </span>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4 font-medium text-slate-600">
                      {v.category}
                    </td>

                    {/* Fuel */}
                    <td className="py-3 px-4 text-slate-600 font-medium">
                      {v.fuel_type}
                    </td>

                    {/* Rate */}
                    <td className="py-3 px-4 font-bold text-slate-900">
                      ${v.daily_rate.toFixed(2)}/d
                    </td>

                    {/* Mileage */}
                    <td className="py-3 px-4 font-mono text-slate-500">
                      {v.mileage.toLocaleString()} mi
                    </td>

                    {/* Status Dropdown */}
                    <td className="py-3 px-4">
                      <select
                        value={v.status}
                        onChange={(e) => handleStatusChange(v.id, e.target.value)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider border focus:outline-none ${
                          v.status === 'available' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                          v.status === 'rented' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                          v.status === 'maintenance' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                          'bg-slate-100 text-slate-600 border-slate-300'
                        }`}
                      >
                        <option value="available">Available</option>
                        <option value="rented">Rented</option>
                        <option value="maintenance">Maintenance</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right space-x-1.5">
                      <button
                        onClick={() => openEditModal(v)}
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600"
                        title="Edit Details"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(v.id, `${v.make} ${v.model}`)}
                        className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600"
                        title="Delete from Fleet"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ADD / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-xl font-bold text-slate-900">
                {isEditing ? 'Edit Vehicle Specifications' : 'Add Vehicle to Fleet'}
              </h3>
              <button onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400 hover:text-slate-600" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Make</label>
                  <input
                    type="text"
                    required
                    value={make}
                    onChange={(e) => setMake(e.target.value)}
                    placeholder="e.g. Tesla"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Model</label>
                  <input
                    type="text"
                    required
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="e.g. Model 3"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Year</label>
                  <input
                    type="number"
                    required
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">License Plate</label>
                  <input
                    type="text"
                    required
                    value={licensePlate}
                    onChange={(e) => setLicensePlate(e.target.value)}
                    placeholder="EV-123-NY"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                  >
                    <option value="Sedan">Sedan</option>
                    <option value="SUV">SUV</option>
                    <option value="Luxury">Luxury</option>
                    <option value="Electric">Electric</option>
                    <option value="Sports">Sports</option>
                    <option value="Van">Van</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Daily Rate ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={dailyRate}
                    onChange={(e) => setDailyRate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Transmission</label>
                  <select
                    value={transmission}
                    onChange={(e) => setTransmission(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                  >
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Fuel Type</label>
                  <select
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                  >
                    <option value="Electric">Electric</option>
                    <option value="Petrol">Petrol</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Diesel">Diesel</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Seats</label>
                  <input
                    type="number"
                    required
                    value={seats}
                    onChange={(e) => setSeats(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Current Mileage</label>
                  <input
                    type="number"
                    value={mileage}
                    onChange={(e) => setMileage(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono font-semibold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Status</label>
                  <select
                    value={vehicleStatus}
                    onChange={(e) => setVehicleStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  >
                    <option value="available">Available</option>
                    <option value="rented">Rented</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Image URL</label>
                <input
                  type="url"
                  required
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Features (comma separated)
                </label>
                <input
                  type="text"
                  value={featuresStr}
                  onChange={(e) => setFeaturesStr(e.target.value)}
                  placeholder="Autopilot, Bluetooth, Heated Seats, AWD"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-electric-600 hover:bg-electric-500 text-white font-bold shadow-md disabled:opacity-50"
                >
                  {saving ? 'Saving...' : isEditing ? 'Update Vehicle' : 'Add Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
