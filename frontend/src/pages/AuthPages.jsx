import React, { useState } from 'react';
import { 
  Car, Lock, Mail, User, Phone, MapPin, 
  CreditCard, Key, ShieldCheck, ArrowRight, Eye, EyeOff, CheckCircle 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AuthPages({ initialMode = 'login', setActivePage }) {
  const [mode, setMode] = useState(initialMode); // 'login' or 'register'
  const { login, register } = useAuth();
  const { success, error } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [drivingLicense, setDrivingLicense] = useState('');
  const [licenseExpiry, setLicenseExpiry] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fillDemo = (role) => {
    if (role === 'admin') {
      setEmail('admin@rentwheels.com');
      setPassword('AdminPassword123!');
      setMode('login');
    } else {
      setEmail('customer@rentwheels.com');
      setPassword('CustomerPassword123!');
      setMode('login');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const loggedUser = await login(email, password);
        success(`Welcome back, ${loggedUser.full_name}!`);
        if (loggedUser.role === 'admin') {
          setActivePage('admin-dashboard');
        } else {
          setActivePage('customer-dashboard');
        }
      } else {
        const newUser = await register({
          email,
          password,
          full_name: fullName,
          phone,
          address,
          driving_license_number: drivingLicense,
          license_expiry: licenseExpiry || null,
        });
        success(`Registration successful! Welcome to RentWheels, ${newUser.full_name}.`);
        setActivePage('customer-dashboard');
      }
    } catch (err) {
      error(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl max-w-md w-full overflow-hidden">
        
        {/* Brand Header */}
        <div className="bg-navy-950 p-6 text-white text-center relative overflow-hidden">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-electric-600 to-teal-500 flex items-center justify-center mx-auto shadow-glow mb-3">
            <Car className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-black tracking-tight">
            Rent<span className="text-electric-400">Wheels</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {mode === 'login' ? 'Access your rental portal & fleet command' : 'Register your driver account'}
          </p>

          {/* Tab Switcher */}
          <div className="grid grid-cols-2 p-1 bg-slate-900 rounded-xl mt-6 border border-slate-800 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`py-2 rounded-lg transition-all ${
                mode === 'login' ? 'bg-electric-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`py-2 rounded-lg transition-all ${
                mode === 'register' ? 'bg-electric-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>
        </div>

        {/* Demo Credentials Quick-Fill Bar */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-600 flex items-center">
            <Key className="w-3.5 h-3.5 text-amber-500 mr-1.5" />
            Quick Demo:
          </span>
          <div className="flex space-x-1.5">
            <button
              type="button"
              onClick={() => fillDemo('admin')}
              className="px-2.5 py-1 bg-white border border-teal-200 text-teal-700 hover:bg-teal-50 rounded-md text-[11px] font-bold shadow-sm"
            >
              Admin (Director)
            </button>
            <button
              type="button"
              onClick={() => fillDemo('customer')}
              className="px-2.5 py-1 bg-white border border-electric-200 text-electric-700 hover:bg-electric-50 rounded-md text-[11px] font-bold shadow-sm"
            >
              Customer (Alex)
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Full Legal Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-electric-500 focus:outline-none"
                />
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-electric-500 focus:outline-none"
              />
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-electric-500 focus:outline-none"
              />
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Registration Extra Fields */}
          {mode === 'register' && (
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-electric-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    License Number
                  </label>
                  <input
                    type="text"
                    required
                    value={drivingLicense}
                    onChange={(e) => setDrivingLicense(e.target.value)}
                    placeholder="DL-NY-90214"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-medium focus:ring-2 focus:ring-electric-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  License Expiration Date
                </label>
                <input
                  type="date"
                  value={licenseExpiry}
                  onChange={(e) => setLicenseExpiry(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-electric-500 focus:outline-none bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Residential Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, City, State, ZIP"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-electric-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-electric-600 hover:bg-electric-500 font-bold text-sm text-white shadow-glow flex items-center justify-center space-x-2 transition-all hover:scale-[1.01] disabled:opacity-50"
            >
              <span>{submitting ? 'Authenticating...' : mode === 'login' ? 'Sign In to Portal' : 'Register Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-[11px] text-center text-slate-400 pt-1">
            Protected by role-based RBAC with JWT token session management.
          </div>
        </form>

      </div>
    </div>
  );
}
