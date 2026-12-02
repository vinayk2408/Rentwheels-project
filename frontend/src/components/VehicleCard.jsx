import React from 'react';
import { Users, Fuel, Gauge, Zap, Check, ArrowRight } from 'lucide-react';

export default function VehicleCard({ vehicle, onSelectVehicle, onBookNow }) {
  const isAvailable = vehicle.status === 'available';

  const getStatusBadge = (status) => {
    switch (status) {
      case 'available':
        return <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">Available</span>;
      case 'rented':
        return <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-600 border border-blue-500/20">Currently Rented</span>;
      case 'maintenance':
        return <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-600 border border-amber-500/20">In Maintenance</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-500/10 text-slate-600 border border-slate-500/20">Inactive</span>;
    }
  };

  const getFuelIcon = (fuel) => {
    if (fuel?.toLowerCase() === 'electric') {
      return <Zap className="w-3.5 h-3.5 text-teal-500 mr-1" />;
    }
    return <Fuel className="w-3.5 h-3.5 text-slate-400 mr-1" />;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-premium hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
      
      {/* Image Container with Badges */}
      <div className="relative h-52 w-full overflow-hidden bg-slate-100">
        <img
          src={vehicle.image_url}
          alt={`${vehicle.make} ${vehicle.model}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent"></div>
        
        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex items-center space-x-2">
          <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-navy-900/90 text-white backdrop-blur-md border border-slate-700">
            {vehicle.category}
          </span>
          {vehicle.year && (
            <span className="px-2 py-1 rounded-lg text-xs font-medium bg-slate-800/80 text-slate-200 backdrop-blur-md">
              {vehicle.year}
            </span>
          )}
        </div>

        <div className="absolute top-3 right-3">
          {getStatusBadge(vehicle.status)}
        </div>

        {/* License plate tag */}
        <div className="absolute bottom-3 left-3">
          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-900/80 text-teal-400 border border-slate-700">
            {vehicle.license_plate}
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-baseline justify-between mb-1">
            <h3 className="text-lg font-bold text-slate-900 group-hover:text-electric-600 transition-colors">
              {vehicle.make} {vehicle.model}
            </h3>
          </div>

          {/* Quick Specs Grid */}
          <div className="grid grid-cols-3 gap-2 my-3 py-2.5 border-y border-slate-100 text-xs text-slate-600">
            <div className="flex items-center">
              <Users className="w-3.5 h-3.5 text-slate-400 mr-1.5 flex-shrink-0" />
              <span>{vehicle.seats} Seats</span>
            </div>
            <div className="flex items-center">
              <Gauge className="w-3.5 h-3.5 text-slate-400 mr-1.5 flex-shrink-0" />
              <span className="truncate">{vehicle.transmission}</span>
            </div>
            <div className="flex items-center">
              {getFuelIcon(vehicle.fuel_type)}
              <span className="truncate">{vehicle.fuel_type}</span>
            </div>
          </div>

          {/* Highlights / Features (up to 2 tags) */}
          {vehicle.features && vehicle.features.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {vehicle.features.slice(0, 2).map((feat, idx) => (
                <span key={idx} className="inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                  <Check className="w-3 h-3 text-teal-600 mr-1" />
                  {feat}
                </span>
              ))}
              {vehicle.features.length > 2 && (
                <span className="text-[11px] text-slate-400 self-center">
                  +{vehicle.features.length - 2} more
                </span>
              )}
            </div>
          )}
        </div>

        {/* Pricing and Action */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between mt-auto">
          <div>
            <span className="text-2xl font-black text-slate-900">${vehicle.daily_rate}</span>
            <span className="text-xs text-slate-500 font-medium"> / day</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => onSelectVehicle(vehicle.id)}
              className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Details
            </button>
            <button
              disabled={!isAvailable}
              onClick={() => onBookNow ? onBookNow(vehicle.id) : onSelectVehicle(vehicle.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1 transition-all ${
                isAvailable 
                  ? 'bg-electric-600 hover:bg-electric-500 text-white shadow-md hover:shadow-glow'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>{isAvailable ? 'Reserve' : 'Unavailable'}</span>
              {isAvailable && <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
