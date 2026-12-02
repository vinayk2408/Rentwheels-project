import React, { useState, useEffect } from 'react';
import { 
  Car, Calendar, CreditCard, Shield, Clock, 
  ArrowRight, FileText, CheckCircle2, AlertCircle, Sparkles, ChevronRight 
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function CustomerDashboardPage({ setActivePage, onViewReceipt }) {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const data = await api.getMyBookings();
        setBookings(data);
      } catch (err) {
        console.error('Failed to load user bookings:', err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const activeBooking = bookings.find((b) => b.status === 'picked_up' || b.status === 'confirmed');
  const completedBookings = bookings.filter((b) => b.status === 'returned');
  const totalSpent = bookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((acc, curr) => acc + (curr.total_price || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-electric-950 rounded-3xl p-6 sm:p-10 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-slate-800">
        <div className="space-y-2">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-slate-800/80 text-teal-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Driver Member Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Welcome back, {user?.full_name || 'Driver'}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            License: <span className="font-mono text-teal-400 font-semibold">{user?.driving_license_number || 'DL-VERIFIED'}</span> • 
            Status: <span className="text-emerald-400 font-semibold">Active & Insured</span>
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setActivePage('vehicles')}
            className="px-5 py-3 rounded-xl bg-electric-600 hover:bg-electric-500 font-bold text-xs text-white shadow-glow transition-all hover:scale-[1.02] flex items-center space-x-2"
          >
            <Car className="w-4 h-4" />
            <span>Book Next Vehicle</span>
          </button>
          <button
            onClick={() => setActivePage('profile')}
            className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 font-semibold text-xs text-slate-200 border border-slate-700 transition-colors"
          >
            Edit Profile
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-electric-50 text-electric-600 flex items-center justify-center font-bold">
            <Car className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Active / Upcoming</div>
            <div className="text-2xl font-black text-slate-900 mt-0.5">
              {bookings.filter((b) => ['confirmed', 'picked_up'].includes(b.status)).length} Trips
            </div>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Completed Rentals</div>
            <div className="text-2xl font-black text-slate-900 mt-0.5">
              {completedBookings.length} Trips
            </div>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Spend</div>
            <div className="text-2xl font-black text-slate-900 mt-0.5">
              ${totalSpent.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* ACTIVE ONGOING RENTAL CARD (IF ANY) */}
      {activeBooking && (
        <div className="bg-white rounded-3xl border border-electric-500/30 shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-electric-600 to-navy-900 px-6 py-3 text-white flex items-center justify-between text-xs font-semibold">
            <span className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-teal-400" />
              <span>Current Ongoing Rental Trip</span>
            </span>
            <span className="uppercase text-[10px] tracking-wider px-2 py-0.5 bg-white/20 rounded font-mono">
              STATUS: {activeBooking.status}
            </span>
          </div>

          <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center space-x-6">
              {activeBooking.vehicle?.image_url && (
                <img
                  src={activeBooking.vehicle.image_url}
                  alt={activeBooking.vehicle.model}
                  className="w-32 h-20 object-cover rounded-2xl border border-slate-200 shadow-sm hidden sm:block"
                />
              )}
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-electric-600">
                  {activeBooking.vehicle?.category}
                </span>
                <h3 className="text-xl font-black text-slate-900">
                  {activeBooking.vehicle?.year} {activeBooking.vehicle?.make} {activeBooking.vehicle?.model}
                </h3>
                <div className="flex items-center space-x-3 text-xs text-slate-500 font-mono">
                  <span>Plate: {activeBooking.vehicle?.license_plate}</span>
                  <span>•</span>
                  <span>Ref: {activeBooking.booking_reference}</span>
                </div>
                <div className="text-xs text-slate-600 font-medium pt-1">
                  Duration: {activeBooking.start_date} to {activeBooking.end_date} ({activeBooking.total_days} days)
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => onViewReceipt(activeBooking.id)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center space-x-1.5 transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-electric-600" />
                <span>View Receipt</span>
              </button>
              <button
                onClick={() => setActivePage('my-bookings')}
                className="px-4 py-2.5 rounded-xl bg-electric-600 hover:bg-electric-500 text-white text-xs font-bold shadow-md transition-colors"
              >
                Manage Trip
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RECENT BOOKING HISTORY */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-black text-slate-900">Recent Rental History</h3>
            <p className="text-xs text-slate-500 mt-0.5">Your past and upcoming reservations</p>
          </div>
          <button
            onClick={() => setActivePage('my-bookings')}
            className="text-xs font-bold text-electric-600 hover:text-electric-700 flex items-center space-x-1"
          >
            <span>View All Trips</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-slate-100 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <Car className="w-10 h-10 text-slate-300 mx-auto" />
            <h4 className="text-base font-bold text-slate-800">No Rentals Yet</h4>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              You haven't reserved any vehicles yet. Explore our fleet and take your first trip.
            </p>
            <button
              onClick={() => setActivePage('vehicles')}
              className="px-4 py-2 rounded-xl bg-electric-600 text-white font-bold text-xs shadow-sm mt-2"
            >
              Explore Vehicles
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Booking Ref</th>
                  <th className="py-3 px-4">Vehicle</th>
                  <th className="py-3 px-4">Dates</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Total Price</th>
                  <th className="py-3 px-4 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {bookings.slice(0, 5).map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {b.booking_reference}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900">
                      {b.vehicle ? `${b.vehicle.year} ${b.vehicle.make} ${b.vehicle.model}` : 'Vehicle'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 font-mono">
                      {b.start_date} → {b.end_date}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        b.status === 'confirmed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        b.status === 'picked_up' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                        b.status === 'returned' ? 'bg-slate-100 text-slate-600' :
                        'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-black text-slate-900">
                      ${b.total_price.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {b.status !== 'cancelled' && (
                        <button
                          onClick={() => onViewReceipt(b.id)}
                          className="px-2.5 py-1 text-electric-600 hover:text-electric-700 font-bold hover:underline"
                        >
                          Invoice
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
