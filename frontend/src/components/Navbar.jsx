import React, { useState } from 'react';
import { 
  Car, Shield, User, LogOut, LayoutDashboard, Key, 
  Menu, X, Calendar, Wrench, BarChart3, ChevronDown, CheckCircle 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Navbar({ activePage, setActivePage, setSelectedVehicleId, setReceiptBookingId }) {
  const { user, isAuthenticated, isAdmin, logout, login } = useAuth();
  const { success, error } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [demoDropdownOpen, setDemoDropdownOpen] = useState(false);

  const handleNav = (page) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDemoLogin = async (role) => {
    try {
      if (role === 'admin') {
        await login('admin@rentwheels.com', 'AdminPassword123!');
        success('Logged in as Fleet Director (Admin)!');
        handleNav('admin-dashboard');
      } else {
        await login('customer@rentwheels.com', 'CustomerPassword123!');
        success('Logged in as Alex Morgan (Customer)!');
        handleNav('customer-dashboard');
      }
      setDemoDropdownOpen(false);
    } catch (err) {
      error(err.message || 'Demo login failed');
    }
  };

  const handleLogout = () => {
    logout();
    success('You have been signed out.');
    handleNav('landing');
  };

  return (
    <header className="sticky top-0 z-40 bg-navy-900/95 backdrop-blur-md border-b border-slate-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <div 
            onClick={() => handleNav('landing')} 
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-electric-600 to-teal-500 flex items-center justify-center shadow-glow group-hover:scale-105 transition-transform">
              <Car className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-2xl font-extrabold tracking-tight text-white flex items-center">
                Rent<span className="text-electric-400">Wheels</span>
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-widest text-teal-400 block -mt-1">
                Cloud Fleet System
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            <button
              onClick={() => handleNav('landing')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                activePage === 'landing' ? 'text-electric-400 bg-white/5' : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => handleNav('vehicles')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                activePage === 'vehicles' ? 'text-electric-400 bg-white/5' : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              Explore Fleet
            </button>

            {isAuthenticated && !isAdmin && (
              <>
                <button
                  onClick={() => handleNav('customer-dashboard')}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activePage === 'customer-dashboard' ? 'text-electric-400 bg-white/5' : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => handleNav('my-bookings')}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activePage === 'my-bookings' ? 'text-electric-400 bg-white/5' : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  My Bookings
                </button>
              </>
            )}

            {isAuthenticated && isAdmin && (
              <>
                <button
                  onClick={() => handleNav('admin-dashboard')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center space-x-1.5 transition-colors ${
                    activePage === 'admin-dashboard' ? 'text-teal-400 bg-teal-500/10' : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <BarChart3 className="w-4 h-4 text-teal-400" />
                  <span>Command Center</span>
                </button>
                <button
                  onClick={() => handleNav('admin-vehicles')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activePage === 'admin-vehicles' ? 'text-teal-400 bg-teal-500/10' : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  Fleet Inventory
                </button>
                <button
                  onClick={() => handleNav('admin-bookings')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activePage === 'admin-bookings' ? 'text-teal-400 bg-teal-500/10' : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  All Bookings
                </button>
                <button
                  onClick={() => handleNav('admin-maintenance')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center space-x-1 transition-colors ${
                    activePage === 'admin-maintenance' ? 'text-teal-400 bg-teal-500/10' : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Maintenance</span>
                </button>
              </>
            )}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Demo Login Quick Switcher */}
            <div className="relative">
              <button
                onClick={() => setDemoDropdownOpen(!demoDropdownOpen)}
                className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-xs font-semibold text-slate-300 flex items-center space-x-1.5 transition-colors"
                title="Quick demo login with 1 click"
              >
                <Key className="w-3.5 h-3.5 text-amber-400" />
                <span>Demo Accounts</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {demoDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl py-2 z-50 text-xs">
                  <div className="px-3 py-1.5 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                    Instant Demo Switcher
                  </div>
                  <button
                    onClick={() => handleDemoLogin('admin')}
                    className="w-full text-left px-3 py-2 hover:bg-slate-800 flex items-center justify-between text-slate-200"
                  >
                    <div>
                      <div className="font-semibold text-teal-400">Elena Rostova</div>
                      <div className="text-[11px] text-slate-400">Fleet Director (Admin)</div>
                    </div>
                    <span className="px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-300 font-mono text-[10px]">admin</span>
                  </button>
                  <button
                    onClick={() => handleDemoLogin('customer')}
                    className="w-full text-left px-3 py-2 hover:bg-slate-800 flex items-center justify-between text-slate-200"
                  >
                    <div>
                      <div className="font-semibold text-electric-400">Alex Morgan</div>
                      <div className="text-[11px] text-slate-400">Standard Customer</div>
                    </div>
                    <span className="px-1.5 py-0.5 rounded bg-electric-500/20 text-electric-300 font-mono text-[10px]">client</span>
                  </button>
                </div>
              )}
            </div>

            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center space-x-2.5 px-3.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 hover:border-slate-600 transition-all text-sm font-medium"
                >
                  <div className="w-7 h-7 rounded-lg bg-electric-600/30 border border-electric-500/40 text-electric-400 flex items-center justify-center font-bold text-xs">
                    {user?.full_name?.charAt(0) || 'U'}
                  </div>
                  <span className="text-slate-200 max-w-[120px] truncate">{user?.full_name}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl py-1.5 z-50">
                    <div className="px-4 py-2 border-b border-slate-800">
                      <p className="text-xs text-slate-400">Signed in as</p>
                      <p className="text-sm font-semibold text-white truncate">{user?.email}</p>
                      <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        isAdmin ? 'bg-teal-500/20 text-teal-300' : 'bg-electric-500/20 text-electric-300'
                      }`}>
                        {user?.role}
                      </span>
                    </div>

                    <button
                      onClick={() => handleNav('profile')}
                      className="w-full text-left px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 hover:text-white flex items-center space-x-2"
                    >
                      <User className="w-4 h-4 text-slate-400" />
                      <span>Account Settings</span>
                    </button>

                    {isAdmin ? (
                      <button
                        onClick={() => handleNav('admin-dashboard')}
                        className="w-full text-left px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 hover:text-white flex items-center space-x-2"
                      >
                        <LayoutDashboard className="w-4 h-4 text-teal-400" />
                        <span>Admin Console</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleNav('my-bookings')}
                        className="w-full text-left px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 hover:text-white flex items-center space-x-2"
                      >
                        <Calendar className="w-4 h-4 text-electric-400" />
                        <span>Rental Trips</span>
                      </button>
                    )}

                    <div className="border-t border-slate-800 my-1"></div>

                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2.5 text-sm text-rose-400 hover:bg-rose-500/10 flex items-center space-x-2"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleNav('login')}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-200 hover:text-white hover:bg-white/5 transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => handleNav('register')}
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-electric-600 hover:bg-electric-500 text-white shadow-glow transition-all hover:scale-[1.02]"
                >
                  Register
                </button>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Toggle */}
          <div className="flex md:hidden items-center space-x-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-navy-950 px-4 pt-3 pb-6 space-y-2">
          <button
            onClick={() => handleNav('landing')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-slate-200 hover:bg-slate-800 text-base font-medium"
          >
            Home
          </button>
          <button
            onClick={() => handleNav('vehicles')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-slate-200 hover:bg-slate-800 text-base font-medium"
          >
            Explore Fleet
          </button>

          {isAuthenticated ? (
            <>
              {isAdmin ? (
                <>
                  <button
                    onClick={() => handleNav('admin-dashboard')}
                    className="w-full text-left px-3 py-2.5 rounded-lg text-teal-400 bg-teal-500/10 text-base font-medium flex items-center space-x-2"
                  >
                    <BarChart3 className="w-4 h-4" />
                    <span>Admin Dashboard</span>
                  </button>
                  <button
                    onClick={() => handleNav('admin-vehicles')}
                    className="w-full text-left px-3 py-2.5 rounded-lg text-slate-200 hover:bg-slate-800 text-base font-medium"
                  >
                    Fleet Inventory
                  </button>
                  <button
                    onClick={() => handleNav('admin-bookings')}
                    className="w-full text-left px-3 py-2.5 rounded-lg text-slate-200 hover:bg-slate-800 text-base font-medium"
                  >
                    All Bookings
                  </button>
                  <button
                    onClick={() => handleNav('admin-maintenance')}
                    className="w-full text-left px-3 py-2.5 rounded-lg text-slate-200 hover:bg-slate-800 text-base font-medium"
                  >
                    Maintenance Records
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => handleNav('customer-dashboard')}
                    className="w-full text-left px-3 py-2.5 rounded-lg text-electric-400 bg-electric-500/10 text-base font-medium"
                  >
                    Customer Dashboard
                  </button>
                  <button
                    onClick={() => handleNav('my-bookings')}
                    className="w-full text-left px-3 py-2.5 rounded-lg text-slate-200 hover:bg-slate-800 text-base font-medium"
                  >
                    My Trips & Bookings
                  </button>
                </>
              )}

              <button
                onClick={() => handleNav('profile')}
                className="w-full text-left px-3 py-2.5 rounded-lg text-slate-200 hover:bg-slate-800 text-base font-medium"
              >
                Profile Settings
              </button>

              <button
                onClick={handleLogout}
                className="w-full text-left px-3 py-2.5 rounded-lg text-rose-400 hover:bg-rose-500/10 text-base font-medium"
              >
                Sign Out ({user?.full_name})
              </button>
            </>
          ) : (
            <div className="pt-3 border-t border-slate-800 flex flex-col space-y-2">
              <button
                onClick={() => handleNav('login')}
                className="w-full py-2.5 rounded-xl border border-slate-700 text-center font-semibold text-slate-200"
              >
                Sign In
              </button>
              <button
                onClick={() => handleNav('register')}
                className="w-full py-2.5 rounded-xl bg-electric-600 text-center font-semibold text-white shadow-glow"
              >
                Register
              </button>
              <div className="flex space-x-2 pt-2">
                <button
                  onClick={() => handleDemoLogin('admin')}
                  className="flex-1 py-2 rounded-lg bg-teal-500/20 text-teal-300 text-xs font-semibold"
                >
                  ⚡ Demo Admin
                </button>
                <button
                  onClick={() => handleDemoLogin('customer')}
                  className="flex-1 py-2 rounded-lg bg-electric-500/20 text-electric-300 text-xs font-semibold"
                >
                  ⚡ Demo Client
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
