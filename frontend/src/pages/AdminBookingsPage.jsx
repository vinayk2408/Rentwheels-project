import React, { useState, useEffect } from 'react';
import { 
  Calendar, Search, Filter, CheckCircle2, Clock, 
  ArrowRight, FileText, X, AlertTriangle, User, Car 
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function AdminBookingsPage({ onViewReceipt }) {
  const { success, error } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const data = await api.adminGetBookings({
        status: statusFilter === 'all' ? undefined : statusFilter,
        search: search || undefined,
      });
      setBookings(data);
    } catch (err) {
      error(err.message || 'Failed to fetch bookings list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchBookings();
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await api.adminUpdateBookingStatus(id, newStatus);
      success(`Booking status transitioned to "${newStatus}". Fleet synchronized.`);
      fetchBookings();
    } catch (err) {
      error(err.message || 'Failed to update booking status.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Booking Dispatch & Management</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Review customer reservations, authorize vehicle check-outs, process returns, and inspect receipts
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search booking ref, customer name, email, or plate..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 font-medium focus:ring-2 focus:ring-electric-500 focus:outline-none"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </form>

        <div className="flex items-center space-x-2">
          {['all', 'confirmed', 'picked_up', 'returned', 'cancelled'].map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors ${
                statusFilter === tab
                  ? 'bg-navy-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 bg-slate-100 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-16 text-slate-400 text-sm">
            No booking records found matching current query.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-4">Booking Ref</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Vehicle Reserved</th>
                  <th className="py-3.5 px-4">Rental Timeline</th>
                  <th className="py-3.5 px-4 text-right">Settled Total</th>
                  <th className="py-3.5 px-4">Current Status</th>
                  <th className="py-3.5 px-4 text-right">Dispatch Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                    
                    {/* Booking Reference */}
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
                        {b.booking_reference}
                      </span>
                    </td>

                    {/* Customer */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{b.user?.full_name || 'Driver'}</div>
                      <div className="text-[11px] text-slate-400">{b.user?.email}</div>
                    </td>

                    {/* Vehicle */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">
                        {b.vehicle ? `${b.vehicle.year} ${b.vehicle.make} ${b.vehicle.model}` : 'Vehicle'}
                      </div>
                      <div className="text-[11px] font-mono text-teal-600">
                        {b.vehicle?.license_plate}
                      </div>
                    </td>

                    {/* Dates */}
                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      <div>{b.start_date} → {b.end_date}</div>
                      <div className="text-[11px] text-slate-400 font-sans">{b.total_days} rental days</div>
                    </td>

                    {/* Total Price */}
                    <td className="py-3.5 px-4 text-right font-black text-slate-900">
                      ${b.total_price.toFixed(2)}
                    </td>

                    {/* Status Badge */}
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

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right space-x-1">
                      {b.status === 'confirmed' && (
                        <button
                          onClick={() => handleUpdateStatus(b.id, 'picked_up')}
                          className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] shadow-sm"
                          title="Mark Picked Up by Customer"
                        >
                          Check Out
                        </button>
                      )}

                      {b.status === 'picked_up' && (
                        <button
                          onClick={() => handleUpdateStatus(b.id, 'returned')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] shadow-sm"
                          title="Mark Returned to Fleet"
                        >
                          Check In (Return)
                        </button>
                      )}

                      {b.status !== 'cancelled' && (
                        <button
                          onClick={() => onViewReceipt(b.id)}
                          className="px-2 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-[11px]"
                          title="Inspect Tax Invoice"
                        >
                          Receipt
                        </button>
                      )}

                      {['pending', 'confirmed'].includes(b.status) && (
                        <button
                          onClick={() => handleUpdateStatus(b.id, 'cancelled')}
                          className="px-2 py-1 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 font-bold text-[11px]"
                          title="Cancel Reservation"
                        >
                          Cancel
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
