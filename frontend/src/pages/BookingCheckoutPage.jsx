import React, { useState } from 'react';
import { 
  ArrowLeft, CheckCircle2, ShieldCheck, Car, Calendar, 
  CreditCard, Sparkles, AlertTriangle, FileText, Lock 
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import SimulatedPaymentModal from '../components/SimulatedPaymentModal';

export default function BookingCheckoutPage({ 
  checkoutData, 
  onBack, 
  onViewReceipt, 
  setActivePage 
}) {
  const { success, error } = useToast();

  const { 
    vehicle, 
    startDate: initialStart, 
    endDate: initialEnd, 
    includeInsurance: initialIns, 
    includeRoadside: initialRoad, 
    quote: initialQuote 
  } = checkoutData || {};

  const [startDate, setStartDate] = useState(initialStart || '');
  const [endDate, setEndDate] = useState(initialEnd || '');
  const [includeInsurance, setIncludeInsurance] = useState(initialIns !== undefined ? initialIns : true);
  const [includeRoadside, setIncludeRoadside] = useState(initialRoad !== undefined ? initialRoad : false);
  const [notes, setNotes] = useState('');

  const [booking, setBooking] = useState(null);
  const [isCreatingBooking, setIsCreatingBooking] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [confirmedPayment, setConfirmedPayment] = useState(null);

  if (!vehicle) {
    return (
      <div className="max-w-4xl mx-auto py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">No Vehicle Selected for Checkout</h2>
        <button
          onClick={() => setActivePage('vehicles')}
          className="px-5 py-2.5 bg-electric-600 text-white font-bold rounded-xl text-xs"
        >
          Browse Fleet
        </button>
      </div>
    );
  }

  // Quick calculate days and subtotal
  const days = Math.max(
    1, 
    Math.round((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) || 1
  );
  const subtotal = vehicle.daily_rate * days;
  const insuranceFee = includeInsurance ? 25.0 * days : 0.0;
  const roadsideFee = includeRoadside ? 10.0 * days : 0.0;
  const serviceFee = 20.0;
  const taxable = subtotal + insuranceFee + roadsideFee + serviceFee;
  const taxAmount = roundTwo(taxable * 0.10);
  const totalPrice = roundTwo(taxable + taxAmount);

  function roundTwo(num) {
    return Math.round((num + Number.EPSILON) * 100) / 100;
  }

  const handleCreateBookingAndPay = async () => {
    try {
      setIsCreatingBooking(true);
      const newBooking = await api.createBooking({
        vehicle_id: vehicle.id,
        start_date: startDate,
        end_date: endDate,
        include_insurance: includeInsurance,
        include_roadside: includeRoadside,
        notes: notes || undefined,
      });

      setBooking(newBooking);
      setIsCreatingBooking(false);
      setShowPaymentModal(true);
    } catch (err) {
      setIsCreatingBooking(false);
      error(err.message || 'Failed to initialize booking.');
    }
  };

  const handlePaymentSuccess = (paymentRecord) => {
    setShowPaymentModal(false);
    setConfirmedPayment(paymentRecord);
    success(`Reservation ${booking.booking_reference} confirmed and settled!`);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Back button */}
      <button
        onClick={onBack}
        className="inline-flex items-center space-x-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Vehicle Specs</span>
      </button>

      {/* Confirmation State if Payment completed */}
      {confirmedPayment && booking ? (
        <div className="bg-white rounded-3xl border border-emerald-200 shadow-2xl p-8 sm:p-12 text-center space-y-6 animate-in zoom-in-95 duration-300">
          <div className="w-20 h-20 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto border-2 border-emerald-500/30">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2 max-w-lg mx-auto">
            <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold uppercase tracking-wider">
              Booking Confirmed
            </span>
            <h1 className="text-3xl font-black text-slate-900">
              You're Ready to Roll!
            </h1>
            <p className="text-sm text-slate-600">
              Your reservation reference is{' '}
              <span className="font-mono font-bold text-electric-600">{booking.booking_reference}</span>. 
              A digital copy has been stored in your account history.
            </p>
          </div>

          {/* Reserved Car Summary Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 max-w-md mx-auto flex items-center space-x-4 text-left">
            <img
              src={vehicle.image_url}
              alt={vehicle.model}
              className="w-24 h-16 object-cover rounded-xl border border-slate-200"
            />
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">{vehicle.category}</div>
              <div className="text-sm font-bold text-slate-900">{vehicle.year} {vehicle.make} {vehicle.model}</div>
              <div className="text-xs text-slate-500 font-mono mt-0.5">{startDate} → {endDate} ({days} days)</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => onViewReceipt(booking.id)}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs shadow-md flex items-center justify-center space-x-2 transition-all"
            >
              <FileText className="w-4 h-4 text-teal-400" />
              <span>View Official Tax Receipt</span>
            </button>
            <button
              onClick={() => setActivePage('my-bookings')}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-electric-600 hover:bg-electric-500 text-white font-bold text-xs shadow-glow transition-all"
            >
              Manage My Bookings
            </button>
          </div>
        </div>
      ) : (
        /* Normal Checkout Screen */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Form & Add-ons */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Header Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
              <h2 className="text-xl font-black text-slate-900 flex items-center space-x-2">
                <Car className="w-5 h-5 text-electric-600" />
                <span>Trip & Driver Review</span>
              </h2>

              <div className="flex items-center space-x-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <img
                  src={vehicle.image_url}
                  alt={vehicle.model}
                  className="w-28 h-20 object-cover rounded-xl border border-slate-200 flex-shrink-0"
                />
                <div className="space-y-1">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-electric-100 text-electric-700">
                    {vehicle.category}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    {vehicle.year} {vehicle.make} {vehicle.model}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    Plate: {vehicle.license_plate} • {vehicle.seats} Seats • {vehicle.fuel_type}
                  </p>
                </div>
              </div>

              {/* Editable Dates */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Pickup Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-electric-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Return Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-electric-500"
                  />
                </div>
              </div>
            </div>

            {/* Protection Options */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-teal-600" />
                <span>Protection Packages</span>
              </h3>

              <div className="space-y-3">
                <label className="flex items-start space-x-3 p-4 rounded-2xl border border-slate-200 hover:border-electric-500/50 cursor-pointer transition-colors bg-slate-50/50">
                  <input
                    type="checkbox"
                    checked={includeInsurance}
                    onChange={(e) => setIncludeInsurance(e.target.checked)}
                    className="mt-0.5 w-4 h-4 text-electric-600 rounded focus:ring-electric-500"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-slate-900 block text-sm">Full Collision Damage Waiver</span>
                    <span className="text-slate-500">Covers vehicle damage and third-party liabilities with zero deductible.</span>
                    <span className="font-semibold text-electric-600 block mt-1">+$25.00 / day</span>
                  </div>
                </label>

                <label className="flex items-start space-x-3 p-4 rounded-2xl border border-slate-200 hover:border-electric-500/50 cursor-pointer transition-colors bg-slate-50/50">
                  <input
                    type="checkbox"
                    checked={includeRoadside}
                    onChange={(e) => setIncludeRoadside(e.target.checked)}
                    className="mt-0.5 w-4 h-4 text-electric-600 rounded focus:ring-electric-500"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-slate-900 block text-sm">Roadside Assistance Plus</span>
                    <span className="text-slate-500">24/7 key lockout rescue, flat tire change, battery jumping, and towing assistance.</span>
                    <span className="font-semibold text-electric-600 block mt-1">+$10.00 / day</span>
                  </div>
                </label>
              </div>
            </div>

            {/* Special Requests / Notes */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-3">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Special Requests & Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Flight arrival terminal 2, infant child seat requested, etc."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-electric-500 focus:outline-none"
              ></textarea>
            </div>

          </div>

          {/* Right Column: Pricing Breakdown & Settle Button */}
          <div className="lg:col-span-1">
            <div className="sticky top-28 bg-white rounded-3xl border border-slate-200 shadow-xl p-6 space-y-6">
              
              <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
                Order Summary
              </h3>

              <div className="space-y-3 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Base Rate (${vehicle.daily_rate} × {days}d)</span>
                  <span className="font-bold text-slate-800">${subtotal.toFixed(2)}</span>
                </div>
                {includeInsurance && (
                  <div className="flex justify-between">
                    <span>Collision Waiver ({days}d)</span>
                    <span className="font-bold text-slate-800">${insuranceFee.toFixed(2)}</span>
                  </div>
                )}
                {includeRoadside && (
                  <div className="flex justify-between">
                    <span>Roadside Assist ({days}d)</span>
                    <span className="font-bold text-slate-800">${roadsideFee.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Platform & Fleet Svc Fee</span>
                  <span className="font-bold text-slate-800">${serviceFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>State & Municipal Tax (10%)</span>
                  <span className="font-bold text-slate-800">${taxAmount.toFixed(2)}</span>
                </div>

                <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline font-bold text-slate-900">
                  <span className="text-sm">Total Due</span>
                  <span className="text-2xl font-black text-electric-600">${totalPrice.toFixed(2)}</span>
                </div>
              </div>

              {/* Simulated Gateway Disclaimer */}
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] space-y-1">
                <div className="font-bold flex items-center space-x-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  <span>Simulated Test Gateway</span>
                </div>
                <p>This sandbox simulates payment authorization. Real credit cards are never billed.</p>
              </div>

              {/* Submit & Trigger Payment Modal */}
              <button
                onClick={handleCreateBookingAndPay}
                disabled={isCreatingBooking}
                className="w-full py-3.5 rounded-xl bg-electric-600 hover:bg-electric-500 font-bold text-sm text-white shadow-glow hover:scale-[1.01] transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                <Lock className="w-4 h-4" />
                <span>{isCreatingBooking ? 'Validating Availability...' : `Pay $${totalPrice.toFixed(2)}`}</span>
              </button>

              <div className="text-[11px] text-center text-slate-400">
                Atomic database locking prevents conflicting bookings.
              </div>

            </div>
          </div>

        </div>
      )}

      {/* Simulated Payment Gateway Modal */}
      {showPaymentModal && booking && (
        <SimulatedPaymentModal
          booking={booking}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={handlePaymentSuccess}
        />
      )}

    </div>
  );
}
