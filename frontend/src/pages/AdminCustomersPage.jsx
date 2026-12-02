import React, { useState, useEffect } from 'react';
import { 
  Users, Search, Shield, Ban, CheckCircle2, 
  CreditCard, Phone, Mail, Award, Clock 
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function AdminCustomersPage() {
  const { success, error } = useToast();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const data = await api.adminGetCustomers(search);
      setCustomers(data);
    } catch (err) {
      error(err.message || 'Failed to fetch customer directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCustomers();
  };

  const handleToggleStatus = async (id, name, isCurrentlyActive) => {
    const action = isCurrentlyActive ? 'suspend' : 'activate';
    if (!window.confirm(`Are you sure you want to ${action} customer "${name}"?`)) {
      return;
    }

    try {
      const res = await api.adminToggleCustomerStatus(id);
      success(res.message);
      fetchCustomers();
    } catch (err) {
      error(err.message || 'Status toggle failed.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Customer Directory & Accounts</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Review verified driver accounts, lifetime spend analytics, and manage access authorizations
        </p>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer name, email, phone, or license..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 font-medium focus:ring-2 focus:ring-electric-500 focus:outline-none"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </form>

        <div className="text-xs text-slate-500 font-semibold">
          Total Registered Drivers: <strong className="text-slate-900">{customers.length}</strong>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 bg-slate-100 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : customers.length === 0 ? (
          <div className="text-center py-16 text-slate-400 text-sm">
            No customers found matching search query.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-4">Driver Profile</th>
                  <th className="py-3.5 px-4">Contact Info</th>
                  <th className="py-3.5 px-4">Driving License</th>
                  <th className="py-3.5 px-4 text-center">Total Trips</th>
                  <th className="py-3.5 px-4 text-right">Lifetime Spend</th>
                  <th className="py-3.5 px-4">Account Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                    
                    {/* Customer */}
                    <td className="py-3.5 px-4 font-bold text-slate-900 flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-xl bg-electric-50 text-electric-600 font-bold flex items-center justify-center text-xs flex-shrink-0">
                        {c.full_name?.charAt(0) || 'D'}
                      </div>
                      <div>
                        <div>{c.full_name}</div>
                        <div className="text-[11px] text-slate-400 font-normal">
                          Member since {new Date(c.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    </td>

                    {/* Contact */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-1.5 text-slate-700">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        <span>{c.email}</span>
                      </div>
                      {c.phone && (
                        <div className="flex items-center space-x-1.5 text-slate-500 text-[11px] mt-0.5">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          <span>{c.phone}</span>
                        </div>
                      )}
                    </td>

                    {/* Driving License */}
                    <td className="py-3.5 px-4 font-mono font-medium">
                      <div className="text-slate-900 font-semibold">{c.driving_license_number || 'Pending'}</div>
                      {c.license_expiry && (
                        <div className="text-[11px] text-slate-400">Exp: {c.license_expiry}</div>
                      )}
                    </td>

                    {/* Trips Count */}
                    <td className="py-3.5 px-4 text-center">
                      <span className="font-bold text-slate-900">{c.total_bookings}</span>
                      {c.active_trips > 0 && (
                        <span className="block text-[10px] text-teal-600 font-semibold">
                          ({c.active_trips} active)
                        </span>
                      )}
                    </td>

                    {/* Lifetime Spend */}
                    <td className="py-3.5 px-4 text-right font-black text-slate-900">
                      ${c.total_spent.toFixed(2)}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        c.is_active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}>
                        {c.is_active ? 'Active' : 'Suspended'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleToggleStatus(c.id, c.full_name, c.is_active)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                          c.is_active
                            ? 'border border-rose-200 text-rose-600 hover:bg-rose-50'
                            : 'border border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                        }`}
                      >
                        {c.is_active ? 'Suspend' : 'Activate'}
                      </button>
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
