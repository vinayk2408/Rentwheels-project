import React, { useState, useEffect } from 'react';
import { 
  Car, Shield, Zap, Sparkles, ArrowRight, CheckCircle2, 
  Calendar, MapPin, Users, Star, Award, ChevronRight, Clock 
} from 'lucide-react';
import { api } from '../services/api';
import VehicleCard from '../components/VehicleCard';

export default function LandingPage({ setActivePage, setSelectedVehicleId, onBookNow }) {
  const [featuredVehicles, setFeaturedVehicles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Quick hero search state
  const [searchCategory, setSearchCategory] = useState('All');
  const [pickupDate, setPickupDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [returnDate, setReturnDate] = useState(
    new Date(Date.now() + 86400000 * 4).toISOString().split('T')[0]
  );

  useEffect(() => {
    const loadData = async () => {
      try {
        const [vehiclesData, catSummary] = await Promise.all([
          api.getVehicles(),
          api.getCategoriesSummary(),
        ]);
        setFeaturedVehicles(vehiclesData.slice(0, 4));
        setCategories(catSummary);
      } catch (err) {
        console.error('Failed to load landing data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    setActivePage('vehicles');
  };

  return (
    <div className="space-y-24 pb-20">
      
      {/* 1. HERO SECTION */}
      <section className="relative bg-navy-950 text-white overflow-hidden pt-12 pb-24 lg:pt-20 lg:pb-32">
        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-electric-600/20 blur-[130px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-10 right-10 w-[400px] h-[250px] bg-teal-500/15 blur-[120px] rounded-full pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-slate-700/80 text-teal-400 text-xs font-semibold backdrop-blur-md shadow-glow-teal">
              <Sparkles className="w-3.5 h-3.5 text-teal-400" />
              <span>Next-Gen Cloud Vehicle Rental & Fleet Automation</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">
              Premium Mobility. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-electric-400 via-teal-400 to-electric-200">
                Zero Friction Booking.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
              Explore our curated fleet of luxury sedans, electric roadsters, and executive SUVs. 
              Enjoy server-validated instant availability, transparent pricing, and seamless simulated checkout.
            </p>

            {/* Quick Hero Search Card */}
            <div className="pt-6">
              <form 
                onSubmit={handleHeroSearch}
                className="bg-white/95 backdrop-blur-md p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-2xl text-slate-800 max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-4 gap-4 items-center text-left"
              >
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Vehicle Type
                  </label>
                  <select
                    value={searchCategory}
                    onChange={(e) => setSearchCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-electric-500"
                  >
                    <option value="All">All Categories</option>
                    <option value="Electric">Electric</option>
                    <option value="Luxury">Luxury</option>
                    <option value="SUV">SUV</option>
                    <option value="Sports">Sports</option>
                    <option value="Sedan">Sedan</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Pickup Date
                  </label>
                  <input
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-electric-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Return Date
                  </label>
                  <input
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-electric-500"
                  />
                </div>

                <div className="pt-2 sm:pt-4">
                  <button
                    type="submit"
                    className="w-full py-3 px-4 rounded-xl bg-electric-600 hover:bg-electric-500 font-bold text-white text-sm shadow-glow flex items-center justify-center space-x-2 transition-all hover:scale-[1.02]"
                  >
                    <span>Search Fleet</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-10 border-t border-slate-800/80 text-left">
              <div>
                <div className="text-2xl sm:text-3xl font-black text-white">100%</div>
                <div className="text-xs text-slate-400 font-medium">Digital Verification</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-black text-electric-400">12+</div>
                <div className="text-xs text-slate-400 font-medium">Premium Models Ready</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-black text-teal-400">&lt; 60s</div>
                <div className="text-xs text-slate-400 font-medium">Checkout Confirmation</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-black text-white">24 / 7</div>
                <div className="text-xs text-slate-400 font-medium">Fleet Roadside Assist</div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. CATEGORY HIGHLIGHT PILLS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Browse by Fleet Class</h2>
            <p className="text-sm text-slate-500">Select a category tailored to your journey</p>
          </div>
          <button
            onClick={() => setActivePage('vehicles')}
            className="text-xs sm:text-sm font-semibold text-electric-600 hover:text-electric-700 flex items-center space-x-1"
          >
            <span>View All Fleet</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat, idx) => (
            <div
              key={idx}
              onClick={() => setActivePage('vehicles')}
              className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md hover:border-electric-500/50 cursor-pointer transition-all group"
            >
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 group-hover:text-electric-600">
                {cat.category}
              </div>
              <div className="text-lg font-extrabold text-slate-900 mt-1">
                {cat.vehicle_count} Cars
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                From <span className="font-semibold text-slate-800">${cat.min_rate}</span>/day
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. FEATURED VEHICLES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-electric-600">Handpicked Selection</span>
            <h2 className="text-3xl font-black text-slate-900 mt-1">Featured Vehicles</h2>
          </div>
          <button
            onClick={() => setActivePage('vehicles')}
            className="mt-3 sm:mt-0 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
          >
            Explore Complete Inventory ({featuredVehicles.length}+ Cars)
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 bg-slate-200 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredVehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                onSelectVehicle={setSelectedVehicleId}
                onBookNow={onBookNow}
              />
            ))}
          </div>
        )}
      </section>

      {/* 4. HOW IT WORKS */}
      <section className="bg-slate-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-400">Simplified Workflow</span>
            <h2 className="text-3xl font-black text-white mt-1">How RentWheels Works</h2>
            <p className="text-slate-400 text-sm mt-2">
              From vehicle selection to simulated checkout and digital keys in 3 streamlined steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-800/60 border border-slate-700/60 p-8 rounded-3xl relative overflow-hidden group hover:border-electric-500/50 transition-all">
              <div className="w-12 h-12 rounded-2xl bg-electric-600/20 text-electric-400 flex items-center justify-center font-black text-xl mb-6 border border-electric-500/30">
                1
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Select Dates & Vehicle</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Filter by class, fuel type, transmission, or passenger capacity. Our backend automatically validates availability to eliminate overlapping reservations.
              </p>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/60 p-8 rounded-3xl relative overflow-hidden group hover:border-teal-500/50 transition-all">
              <div className="w-12 h-12 rounded-2xl bg-teal-500/20 text-teal-400 flex items-center justify-center font-black text-xl mb-6 border border-teal-500/30">
                2
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Simulated Gateway Checkout</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Choose insurance coverage and roadside assistance. Review the transparent cost breakdown and settle using our simulated test gateway.
              </p>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/60 p-8 rounded-3xl relative overflow-hidden group hover:border-electric-500/50 transition-all">
              <div className="w-12 h-12 rounded-2xl bg-electric-600/20 text-electric-400 flex items-center justify-center font-black text-xl mb-6 border border-electric-500/30">
                3
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Instant Receipt & Key Handover</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Receive your digital invoice and booking reference code immediately. Check in with staff or mobile terminal to pick up and drive.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. WHY RENTWHEELS VALUE PROPOSITIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-xs font-bold uppercase tracking-widest text-electric-600">Enterprise Cloud Architecture</span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
              Designed for Fleet Operators and Discerning Drivers Alike
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              RentWheels bridges the gap between customer convenience and complete fleet operational intelligence. Every reservation, maintenance record, and financial transaction is tied to real database state.
            </p>

            <div className="space-y-3.5 pt-2">
              <div className="flex items-start space-x-3">
                <CheckCircle2 className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Transactional Overlap Prevention</h4>
                  <p className="text-xs text-slate-500">Atomic database concurrency guards prevent double bookings even during simultaneous peak checkout spikes.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <CheckCircle2 className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Real-Time Fleet Maintenance Sync</h4>
                  <p className="text-xs text-slate-500">Scheduled vehicle maintenance automatically flags inventory and updates operational utilization rates.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <CheckCircle2 className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Printable Digital Tax Invoices</h4>
                  <p className="text-xs text-slate-500">Generate and print official branded receipts with itemized subtotal, insurance, and surcharge calculations.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
                alt="Luxury Sports Car"
                className="w-full h-[420px] object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 bg-white p-5 rounded-2xl border border-slate-200 shadow-xl max-w-xs">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
                  99%
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">Fleet Availability Index</div>
                  <div className="text-[11px] text-slate-500">Real-time telematics sync</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CALL TO ACTION BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-electric-950 rounded-3xl p-8 sm:p-14 text-white text-center relative overflow-hidden shadow-2xl border border-slate-800">
          <div className="max-w-2xl mx-auto space-y-5 relative z-10">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              Ready to Experience Next-Gen Car Rental?
            </h2>
            <p className="text-slate-300 text-sm sm:text-base">
              Join thousands of customers who rely on RentWheels for pristine executive cars, road trips, and daily commutes.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => setActivePage('vehicles')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-electric-600 hover:bg-electric-500 text-white font-bold text-sm shadow-glow transition-all hover:scale-[1.02]"
              >
                Browse Fleet Now
              </button>
              <button
                onClick={() => setActivePage('register')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-sm transition-colors"
              >
                Create Free Account
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
