import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, Users, Fuel, Gauge, Zap, CheckCircle2, 
  ShieldCheck, Calendar, Clock, AlertCircle, Sparkles, ChevronRight, Lock 
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function VehicleDetailPage({ vehicleId, onBack, onProceedToCheckout, setActivePage }) {
  const { isAuthenticated } = useAuth();
  const { error } = useToast();

  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);

  // Quote State
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const fourDaysLater = new Date(Date.now() + 86400000 * 4).toISOString().split('T')[0];

  const [startDate, setStartDate] = useState(tomorrow);
  const [endDate, setEndDate] = useState(fourDaysLater);
  const [includeInsurance, setIncludeInsurance] = useState(true);
  const [includeRoadside, setIncludeRoadside] = useState(false);

  const [quote, setQuote] = useState(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [availabilityMessage, setAvailabilityMessage] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);

  useEffect(() => {
    const fetchVehicle = async () => {
      try {
        setLoading(true);
        const data = await api.getVehicleById(vehicleId);
        setVehicle(data);
      } catch (err) {
        error(err.message || 'Failed to load vehicle details.');
      } finally {
        setLoading(false);
      }
    };
    if (vehicleId) fetchVehicle();
  }, [vehicleId]);

  useEffect(() => {
    const fetchQuote = async () => {
      if (!vehicleId || !startDate || !endDate) return;
      if (new Date(endDate) <= new Date(startDate)) {
        setIsAvailable(false);
        setAvailabilityMessage('Return date must be after pickup date.');
        setQuote(null);
        return;
      }

      try {
        setQuoteLoading(true);
        const quoteData = await api.getQuote({
          vehicle_id: vehicleId,
          start_date: startDate,
          end_date: endDate,
          include_insurance: includeInsurance,
          include_roadside: includeRoadside,
        });
        setQuote(quoteData);
        setIsAvailable(quoteData.is_available);
        setAvailabilityMessage(quoteData.availability_message);
      } catch (err) {
        setIsAvailable(false);
        setAvailabilityMessage(err.message || 'Error checking vehicle quote.');
      } finally {
        setQuoteLoading(false);
      }
    };
    fetchQuote();
  }, [vehicleId, startDate, endDate, includeInsurance, includeRoadside]);

  const handleCheckoutClick = () => {
    if (!isAuthenticated) {
      setActivePage('login');
      return;
    }

    onProceedToCheckout({
      vehicle,
      startDate,
      endDate,
      includeInsurance,
      includeRoadside,
      quote,
    });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center animate-pulse space-y-4">
        <div className="h-8 bg-slate-200 rounded w-1/3 mx-auto"></div>
        <div className="h-96 bg-slate-200 rounded-3xl max-w-4xl mx-auto"></div>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">Vehicle Not Found</h2>
        <button onClick={onBack} className="text-electric-600 font-semibold hover:underline">
          Return to Fleet
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Back button */}
      <button
        onClick={onBack}
        className="inline-flex items-center space-x-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Fleet Explorer</span>
      </button>

      {/* Main Grid: Details (Left) + Booking Calculator (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Left Column: Images, Specs, Highlights */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Main Showcase Image */}
          <div className="relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-200 shadow-xl group">
            <img
              src={vehicle.image_url}
              alt={`${vehicle.make} ${vehicle.model}`}
              className="w-full h-[420px] object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>
            
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
              <div>
                <span className="px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider bg-electric-600 text-white shadow-md">
                  {vehicle.category}
                </span>
                <h1 className="text-3xl sm:text-4xl font-black text-white mt-2">
                  {vehicle.year} {vehicle.make} {vehicle.model}
                </h1>
                <p className="text-xs font-mono text-teal-400 mt-1">
                  License Plate: {vehicle.license_plate}
                </p>
              </div>

              <div className="text-right">
                <span className="text-3xl sm:text-4xl font-black text-emerald-400">
                  ${vehicle.daily_rate}
                </span>
                <span className="text-xs text-slate-300 font-medium block"> / day base</span>
              </div>
            </div>
          </div>

          {/* Core Specifications Grid */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-900">Vehicle Specifications</h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-electric-50 text-electric-600 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium">Capacity</div>
                  <div className="text-sm font-bold text-slate-800">{vehicle.seats} Passengers</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <Gauge className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium">Transmission</div>
                  <div className="text-sm font-bold text-slate-800">{vehicle.transmission}</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  {vehicle.fuel_type === 'Electric' ? <Zap className="w-5 h-5" /> : <Fuel className="w-5 h-5" />}
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium">Powertrain</div>
                  <div className="text-sm font-bold text-slate-800">{vehicle.fuel_type}</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium">Fleet Mileage</div>
                  <div className="text-sm font-bold text-slate-800">{vehicle.mileage.toLocaleString()} mi</div>
                </div>
              </div>
            </div>

            {/* Key Features & Amenities */}
            {vehicle.features && vehicle.features.length > 0 && (
              <div className="pt-4 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                  Included Features & Tech
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {vehicle.features.map((feat, idx) => (
                    <div key={idx} className="flex items-center space-x-2 text-xs text-slate-700 font-medium">
                      <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Rental Terms Guarantee */}
          <div className="p-6 rounded-3xl bg-slate-900 text-white flex items-start space-x-4 shadow-lg">
            <ShieldCheck className="w-8 h-8 text-teal-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <h4 className="font-bold text-sm text-white">RentWheels Fleet Guarantee</h4>
              <p className="text-slate-300 leading-relaxed">
                Every vehicle is sanitized, detailed, and undergoes a 20-point digital mechanical inspection prior to handover. 
                Complimentary 24/7 concierge assistance is included with all rentals.
              </p>
            </div>
          </div>

        </div>

        {/* Right Column: Live Booking Quote & Reservation Card */}
        <div className="lg:col-span-1">
          <div className="sticky top-28 bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 space-y-6">
            
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Rental Rate</span>
                <div className="text-2xl font-black text-slate-900">${vehicle.daily_rate} <span className="text-xs text-slate-500 font-normal">/ day</span></div>
              </div>
              <div>
                {isAvailable ? (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Ready to Book
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                    Unavailable
                  </span>
                )}
              </div>
            </div>

            {/* Date Pickers */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Pickup Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-electric-500 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Return Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-electric-500 bg-slate-50"
                />
              </div>
            </div>

            {/* Protection Add-ons */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <span className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Protection & Coverage
              </span>

              <label className="flex items-start space-x-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                <input
                  type="checkbox"
                  checked={includeInsurance}
                  onChange={(e) => setIncludeInsurance(e.target.checked)}
                  className="mt-0.5 w-4 h-4 text-electric-600 rounded focus:ring-electric-500"
                />
                <div className="text-xs">
                  <span className="font-bold text-slate-900 block">Full Collision Damage Waiver</span>
                  <span className="text-slate-500 text-[11px]">$25.00 / day • $0 deductible</span>
                </div>
              </label>

              <label className="flex items-start space-x-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                <input
                  type="checkbox"
                  checked={includeRoadside}
                  onChange={(e) => setIncludeRoadside(e.target.checked)}
                  className="mt-0.5 w-4 h-4 text-electric-600 rounded focus:ring-electric-500"
                />
                <div className="text-xs">
                  <span className="font-bold text-slate-900 block">Roadside Plus 24/7</span>
                  <span className="text-slate-500 text-[11px]">$10.00 / day • Towing & battery jump</span>
                </div>
              </label>
            </div>

            {/* Server-Side Validation Message */}
            {availabilityMessage && (
              <div className={`p-3 rounded-xl text-xs font-medium flex items-center space-x-2 ${
                isAvailable ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
              }`}>
                {isAvailable ? <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" /> : <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />}
                <span>{availabilityMessage}</span>
              </div>
            )}

            {/* Financial Breakdown Table */}
            {quote && isAvailable && (
              <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>${vehicle.daily_rate} × {quote.total_days} days</span>
                  <span className="font-semibold text-slate-800">${quote.subtotal.toFixed(2)}</span>
                </div>
                {quote.insurance_fee > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Collision Waiver ({quote.total_days}d)</span>
                    <span className="font-semibold text-slate-800">${quote.insurance_fee.toFixed(2)}</span>
                  </div>
                )}
                {quote.roadside_assistance_fee > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Roadside Assist ({quote.total_days}d)</span>
                    <span className="font-semibold text-slate-800">${quote.roadside_assistance_fee.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Fleet Service Fee</span>
                  <span className="font-semibold text-slate-800">${quote.service_fee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Estimated Taxes (10%)</span>
                  <span className="font-semibold text-slate-800">${quote.tax_amount.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-baseline pt-2 border-t border-slate-200 text-slate-900 font-bold">
                  <span className="text-sm">Total Quote</span>
                  <span className="text-xl font-black text-electric-600">
                    ${quote.total_price.toFixed(2)}
                  </span>
                </div>
              </div>
            )}

            {/* Reserve Button */}
            <button
              onClick={handleCheckoutClick}
              disabled={!isAvailable || quoteLoading}
              className={`w-full py-3.5 rounded-xl font-bold text-sm text-white shadow-glow flex items-center justify-center space-x-2 transition-all hover:scale-[1.01] ${
                isAvailable && !quoteLoading
                  ? 'bg-electric-600 hover:bg-electric-500'
                  : 'bg-slate-300 text-slate-500 cursor-not-allowed'
              }`}
            >
              <span>{isAuthenticated ? 'Proceed to Checkout' : 'Sign In to Reserve'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="text-[11px] text-center text-slate-400 flex items-center justify-center space-x-1">
              <Lock className="w-3 h-3" />
              <span>Simulated Payment Gateway • Instant Booking Lock</span>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
