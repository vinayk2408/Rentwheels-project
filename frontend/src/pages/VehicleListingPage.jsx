import React, { useState, useEffect } from 'react';
import { 
  Search, Filter, SlidersHorizontal, RotateCcw, 
  Car, Calendar, Users, Fuel, DollarSign, X, Check 
} from 'lucide-react';
import { api } from '../services/api';
import VehicleCard from '../components/VehicleCard';

export default function VehicleListingPage({ onSelectVehicle, onBookNow }) {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [transmission, setTransmission] = useState('All');
  const [fuelType, setFuelType] = useState('All');
  const [minSeats, setMinSeats] = useState('');
  const [maxPrice, setMaxPrice] = useState(300);
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [sortBy, setSortBy] = useState('price_asc');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (category && category !== 'All') params.category = category;
      if (transmission && transmission !== 'All') params.transmission = transmission;
      if (fuelType && fuelType !== 'All') params.fuel_type = fuelType;
      if (minSeats) params.min_seats = minSeats;
      if (maxPrice) params.max_price = maxPrice;
      if (pickupDate && returnDate) {
        params.pickup_date = pickupDate;
        params.return_date = returnDate;
      }

      const data = await api.getVehicles(params);

      // Sort results client-side
      let sorted = [...data];
      if (sortBy === 'price_asc') {
        sorted.sort((a, b) => a.daily_rate - b.daily_rate);
      } else if (sortBy === 'price_desc') {
        sorted.sort((a, b) => b.daily_rate - a.daily_rate);
      } else if (sortBy === 'year_desc') {
        sorted.sort((a, b) => b.year - a.year);
      }

      setVehicles(sorted);
    } catch (err) {
      console.error('Failed to query vehicles:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, [category, transmission, fuelType, minSeats, maxPrice, pickupDate, returnDate, sortBy]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchVehicles();
  };

  const handleResetFilters = () => {
    setSearch('');
    setCategory('All');
    setTransmission('All');
    setFuelType('All');
    setMinSeats('');
    setMaxPrice(300);
    setPickupDate('');
    setReturnDate('');
    setSortBy('price_asc');
  };

  const categories = ['All', 'Electric', 'Luxury', 'SUV', 'Sports', 'Sedan', 'Van'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Explore Fleet Inventory</h1>
          <p className="text-sm text-slate-500 mt-1">
            Choose from {vehicles.length} high-performance and executive rental vehicles
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {/* Mobile Filter Button */}
          <button
            onClick={() => setShowMobileFilters(true)}
            className="md:hidden px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 flex items-center space-x-2"
          >
            <SlidersHorizontal className="w-4 h-4 text-electric-600" />
            <span>Filters</span>
          </button>

          {/* Sort Selector */}
          <div className="flex items-center space-x-2 text-xs">
            <span className="text-slate-500 font-medium">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-electric-500"
            >
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="year_desc">Year: Newest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content Layout: Sidebar + Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* DESKTOP FILTER SIDEBAR */}
        <aside className="hidden lg:block lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-sm font-bold text-slate-900 flex items-center space-x-1.5">
                <SlidersHorizontal className="w-4 h-4 text-electric-600" />
                <span>Filter Fleet</span>
              </span>
              <button
                onClick={handleResetFilters}
                className="text-xs text-electric-600 hover:text-electric-700 font-semibold flex items-center space-x-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>

            {/* Keyword Search */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Search Model
              </label>
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="e.g. Tesla, BMW, Mustang..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-electric-500"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </form>
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Vehicle Category
              </label>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      category === cat
                        ? 'bg-navy-900 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Availability by Dates */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Trip Dates (Availability)
              </label>
              <div className="space-y-2">
                <div>
                  <span className="text-[11px] text-slate-500 block mb-0.5">Pickup</span>
                  <input
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-electric-500"
                  />
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block mb-0.5">Return</span>
                  <input
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-electric-500"
                  />
                </div>
              </div>
              {pickupDate && returnDate && (
                <p className="text-[11px] text-teal-600 font-medium mt-1">
                  Filtering vehicles free from {pickupDate} to {returnDate}
                </p>
              )}
            </div>

            {/* Price Range Slider */}
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                <span>Max Daily Rate</span>
                <span className="text-electric-600 font-extrabold text-sm">${maxPrice}/day</span>
              </div>
              <input
                type="range"
                min="50"
                max="300"
                step="10"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-electric-600 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 mt-1 font-mono">
                <span>$50</span>
                <span>$300+</span>
              </div>
            </div>

            {/* Transmission */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Transmission
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {['All', 'Automatic', 'Manual'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setTransmission(t)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-semibold text-center transition-colors ${
                      transmission === t
                        ? 'bg-electric-50 text-electric-700 border border-electric-300 font-bold'
                        : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Fuel Type */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Fuel / Powertrain
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {['All', 'Electric', 'Hybrid', 'Petrol'].map((f) => (
                  <button
                    key={f}
                    onClick={() => setFuelType(f)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-semibold text-center transition-colors ${
                      fuelType === f
                        ? 'bg-teal-50 text-teal-700 border border-teal-300 font-bold'
                        : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Seats */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Minimum Seats
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { label: 'Any', val: '' },
                  { label: '4+', val: '4' },
                  { label: '5+', val: '5' },
                  { label: '7+', val: '7' },
                ].map((s) => (
                  <button
                    key={s.label}
                    onClick={() => setMinSeats(s.val)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-semibold text-center transition-colors ${
                      minSeats === s.val
                        ? 'bg-electric-600 text-white font-bold'
                        : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </aside>

        {/* VEHICLE GRID CONTAINER */}
        <main className="lg:col-span-3">
          
          {/* Active Filter Badges */}
          {(category !== 'All' || transmission !== 'All' || fuelType !== 'All' || minSeats || search || pickupDate) && (
            <div className="flex flex-wrap items-center gap-2 mb-6 p-3 bg-white rounded-2xl border border-slate-200 text-xs">
              <span className="font-bold text-slate-500">Active Filters:</span>
              {category !== 'All' && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-medium">
                  {category} <X className="w-3 h-3 ml-1 cursor-pointer" onClick={() => setCategory('All')} />
                </span>
              )}
              {search && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-medium">
                  "{search}" <X className="w-3 h-3 ml-1 cursor-pointer" onClick={() => setSearch('')} />
                </span>
              )}
              {transmission !== 'All' && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-medium">
                  {transmission} <X className="w-3 h-3 ml-1 cursor-pointer" onClick={() => setTransmission('All')} />
                </span>
              )}
              {fuelType !== 'All' && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-medium">
                  {fuelType} <X className="w-3 h-3 ml-1 cursor-pointer" onClick={() => setFuelType('All')} />
                </span>
              )}
              {minSeats && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-medium">
                  {minSeats}+ Seats <X className="w-3 h-3 ml-1 cursor-pointer" onClick={() => setMinSeats('')} />
                </span>
              )}
              {pickupDate && returnDate && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-teal-50 text-teal-700 border border-teal-200 font-medium">
                  {pickupDate} to {returnDate} <X className="w-3 h-3 ml-1 cursor-pointer" onClick={() => { setPickupDate(''); setReturnDate(''); }} />
                </span>
              )}
              <button
                onClick={handleResetFilters}
                className="ml-auto text-xs text-electric-600 hover:underline font-bold"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Grid or Skeletons or Empty State */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-96 bg-white rounded-3xl border border-slate-200 p-4 space-y-4 animate-pulse">
                  <div className="h-48 bg-slate-200 rounded-2xl"></div>
                  <div className="h-4 bg-slate-200 rounded w-2/3"></div>
                  <div className="h-3 bg-slate-100 rounded w-1/2"></div>
                  <div className="h-10 bg-slate-100 rounded-xl mt-4"></div>
                </div>
              ))}
            </div>
          ) : vehicles.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-slate-200/80 p-8 space-y-4 shadow-sm">
              <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
                <Car className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">No Vehicles Match Your Search</h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto">
                Try widening your price range, choosing different trip dates, or resetting your filter criteria.
              </p>
              <button
                onClick={handleResetFilters}
                className="px-5 py-2.5 bg-electric-600 hover:bg-electric-500 text-white rounded-xl text-xs font-bold shadow-md transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {vehicles.map((v) => (
                <VehicleCard
                  key={v.id}
                  vehicle={v}
                  onSelectVehicle={onSelectVehicle}
                  onBookNow={onBookNow}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* MOBILE FILTERS MODAL */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex justify-end">
          <div className="bg-white w-full max-w-md h-full overflow-y-auto p-6 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <h3 className="text-lg font-bold text-slate-900">Filter Vehicles</h3>
              <button onClick={() => setShowMobileFilters(false)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Category</label>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCategory(c)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      category === c ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Price */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-2">
                <span>Max Price:</span>
                <span className="text-electric-600">${maxPrice}/day</span>
              </div>
              <input
                type="range"
                min="50"
                max="300"
                step="10"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-electric-600"
              />
            </div>

            <div className="pt-4 flex space-x-3">
              <button
                onClick={handleResetFilters}
                className="w-1/2 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
              >
                Reset
              </button>
              <button
                onClick={() => setShowMobileFilters(false)}
                className="w-1/2 py-2.5 rounded-xl bg-electric-600 text-white text-xs font-bold shadow-md"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
