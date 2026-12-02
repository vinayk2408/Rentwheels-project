import React from 'react';
import { Car, ShieldCheck, CreditCard, Sparkles, Phone, Mail, MapPin } from 'lucide-react';

export default function Footer({ setActivePage }) {
  return (
    <footer className="bg-navy-950 text-slate-400 border-t border-slate-800 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800/80">
          
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-electric-600 to-teal-500 flex items-center justify-center shadow-glow">
                <Car className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-extrabold tracking-tight text-white">
                Rent<span className="text-electric-400">Wheels</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Enterprise cloud-based vehicle rental and automated fleet operations system. 
              Featuring real-time availability validation, simulated payment flows, and comprehensive administrative analytics.
            </p>
            <div className="flex items-center space-x-3 text-xs text-slate-500 pt-2">
              <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-teal-400 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 mr-1" /> 100% Insured Fleet
              </span>
              <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-electric-400 font-medium">
                <Sparkles className="w-3.5 h-3.5 mr-1" /> Instant Confirmation
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-200 mb-4">Fleet Categories</h4>
            <ul className="space-y-2.5 text-sm">
              <li><button onClick={() => setActivePage('vehicles')} className="hover:text-white transition-colors">Electric & Hybrids</button></li>
              <li><button onClick={() => setActivePage('vehicles')} className="hover:text-white transition-colors">Luxury Executive</button></li>
              <li><button onClick={() => setActivePage('vehicles')} className="hover:text-white transition-colors">Premium SUVs</button></li>
              <li><button onClick={() => setActivePage('vehicles')} className="hover:text-white transition-colors">Performance Sports</button></li>
              <li><button onClick={() => setActivePage('vehicles')} className="hover:text-white transition-colors">Passenger Vans</button></li>
            </ul>
          </div>

          {/* Platform & System */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-200 mb-4">Platform</h4>
            <ul className="space-y-2.5 text-sm">
              <li><button onClick={() => setActivePage('vehicles')} className="hover:text-white transition-colors">Browse Vehicles</button></li>
              <li><button onClick={() => setActivePage('login')} className="hover:text-white transition-colors">Customer Portal</button></li>
              <li><button onClick={() => setActivePage('admin-dashboard')} className="hover:text-white transition-colors">Fleet Command Center</button></li>
              <li><a href="/api/docs" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">FastAPI Interactive Docs</a></li>
              <li><a href="/api/health" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">System Health Check</a></li>
            </ul>
          </div>

          {/* Simulated Gateway Info */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-200 mb-4">Development Gateway</h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              This environment utilizes a high-fidelity simulated payment gateway with automatic test card provision.
            </p>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="px-2 py-1 bg-slate-900 border border-slate-800 rounded font-mono text-slate-300">VISA (4242)</span>
              <span className="px-2 py-1 bg-slate-900 border border-slate-800 rounded font-mono text-slate-300">MC (5555)</span>
              <span className="px-2 py-1 bg-slate-900 border border-slate-800 rounded font-mono text-slate-300">Apple Pay</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} RentWheels Inc. Automotive SaaS Architecture. All rights reserved.</p>
          <div className="flex items-center space-x-6 mt-4 sm:mt-0">
            <span>FastAPI + PostgreSQL + React + Vite</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            <span className="text-emerald-400 font-medium">All Systems Operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
