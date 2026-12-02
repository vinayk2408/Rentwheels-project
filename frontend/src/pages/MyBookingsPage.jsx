import React, { useState, useEffect } from 'react';
import { 
  Car, Calendar, FileText, Ban, CheckCircle2, 
  Clock, AlertTriangle, ArrowRight, ShieldCheck, X 
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function MyBookingsPage({ onViewReceipt, setActivePage }) {
  const { success, error } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  const [cancelModalBooking, setCancelModalBooking] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const data = await api.getMyBookings(filterStatus === 'all' ? '' : filterStatus);
      setBookings(data);
    } catch (err) {
      error(err.message || 'Failed to retrieve bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [filterStatus]);

  const handleCancelBooking = async () => {
    if (!cancelModalBooking) return;
    try {
      setCancelling(true);
      await api.cancelBooking(cancelModalBooking.id);
      success(`Booking ${cancelModalBooking.booking_reference} has been cancelled.`);
      setCancelModalBooking(null);
      fetchBookings();
    } catch (err) {
      error(err.message || 'Cancellation rejected.');
    } finally {
      setCancelling(false);
    }
  };

  const statusTabs = ['all', 'confirmed', 'picked_up', 'returned', 'cancelled'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">My Rental Trips</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track your fleet reservations, access official tax invoices, and manage bookings
          </p>
        </div>
        <button
          onClick={() => setActivePage('vehicles')}
          className="px-4 py-2.5 rounded-xl bg-electric-600 hover:bg-electric-500 font-bold text-xs text-white shadow-glow self-start sm:self-auto"
        >
          Book New Vehicle
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {statusTabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setFilterStatus(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all ${
              filterStatus === tab
                ? 'bg-navy-900 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-44 bg-white rounded-3xl border border-slate-200 p-6 animate-pulse"></div>
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 p-8 space-y-4 shadow-sm">
          <Car className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-xl font-bold text-slate-900">No Reservations Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            You do not have any bookings under the "{filterStatus}" status.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const canCancel = ['pending', 'confirmed'].includes(b.status);
            return (
              <div
                key={b.id}
                className="bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                {/* Left info */}
                <div className="flex items-start sm:items-center space-x-4">
                  {b.vehicle?.image_url && (
                    <img
                      src={b.vehicle.image_url}
                      alt={b.vehicle.model}
                      className="w-28 h-20 object-cover rounded-2xl border border-slate-200 flex-shrink-0 hidden sm:block"
                    />
                  )}
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                        {b.booking_reference}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        b.status === 'confirmed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        b.status === 'picked_up' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                        b.status === 'returned' ? 'bg-slate-100 text-slate-600' :
                        'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}>
                        {b.status}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900">
                      {b.vehicle ? `${b.vehicle.year} ${b.vehicle.make} ${b.vehicle.model}` : 'Vehicle'}
                    </h3>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-mono">
                      <span>Plate: {b.vehicle?.license_plate}</span>
                      <span>•</span>
                      <span>{b.start_date} → {b.end_date}</span>
                      <span>•</span>
                      <span>{b.total_days} Days</span>
                    </div>
                  </div>
                </div>

                {/* Right: Pricing & Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between md:justify-end gap-4 pt-4 md:pt-0 border-t md:border-t-0 border-slate-100">
                  <div className="md:text-right">
                    <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Settled Amount</div>
                    <div className="text-xl font-black text-slate-900">${b.total_price.toFixed(2)}</div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {b.status !== 'cancelled' && (
                      <button
                        onClick={() => onViewReceipt(b.id)}
                        className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center space-x-1.5 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 text-electric-600" />
                        <span>Tax Invoice</span>
                      </button>
                    )}

                    {canCancel && (
                      <button
                        onClick={() => setCancelModalBooking(b)}
                        className="px-3.5 py-2 rounded-xl border border-rose-200 hover:bg-rose-50 text-xs font-bold text-rose-600 transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CANCELLATION CONFIRMATION MODAL */}
      {cancelModalBooking && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-lg font-bold text-slate-900">Cancel Reservation?</h3>
              <p className="text-xs text-slate-500">
                Are you sure you want to cancel booking{' '}
                <span className="font-mono font-bold text-slate-800">{cancelModalBooking.booking_reference}</span>? 
                The reserved vehicle will immediately be released back into the fleet.
              </p>
            </div>

            <div className="pt-2 flex space-x-3">
              <button
                onClick={() => setCancelModalBooking(null)}
                disabled={cancelling}
                className="w-1/2 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Keep Booking
              </button>
              <button
                onClick={handleCancelBooking}
                disabled={cancelling}
                className="w-1/2 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white shadow-md"
              >
                {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
