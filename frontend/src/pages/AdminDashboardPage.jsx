import React, { useState, useEffect } from 'react';
import { 
  BarChart3, DollarSign, Car, Calendar, AlertTriangle, 
  Wrench, Users, ArrowUpRight, ShieldCheck, Download, RefreshCw 
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function AdminDashboardPage({ setActivePage }) {
  const { error, success } = useToast();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const data = await api.adminGetDashboard();
      setDashboard(data);
    } catch (err) {
      error(err.message || 'Failed to load administrative analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleExport = async (type) => {
    try {
      const blob = await api.adminExportCsv(type);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rentwheels_${type}_report_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      success(`Exported ${type} report successfully.`);
    } catch (err) {
      error(err.message || 'Failed to download report.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 space-y-6 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/4"></div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-slate-200 rounded-3xl"></div>
          ))}
        </div>
      </div>
    );
  }

  const { metrics, monthly_revenue, category_revenue, fleet_breakdown } = dashboard || {};
  const maxMonthly = Math.max(...(monthly_revenue?.map((m) => m.revenue) || [1]), 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-xs font-bold uppercase tracking-wider mb-2">
            <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
            <span>Live Telematics & Operations System</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Fleet Command Center</h1>
          <p className="text-sm text-slate-500 mt-0.5">Real-time revenue metrics, fleet utilization, and operational diagnostics</p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={fetchDashboardData}
            className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
            title="Refresh Metrics"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            onClick={() => handleExport('revenue')}
            className="px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs flex items-center space-x-1.5 shadow-sm transition-all"
          >
            <Download className="w-3.5 h-3.5 text-teal-400" />
            <span>Export Revenue CSV</span>
          </button>
        </div>
      </div>

      {/* OVERDUE RENTALS ALERT (IF ANY) */}
      {metrics?.overdue_rentals_count > 0 && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />
            <span className="text-xs sm:text-sm font-semibold">
              Fleet Alert: {metrics.overdue_rentals_count} vehicle(s) currently overdue for return. Check bookings manager immediately.
            </span>
          </div>
          <button
            onClick={() => setActivePage('admin-bookings')}
            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-sm"
          >
            Review Overdue
          </button>
        </div>
      )}

      {/* METRIC CARDS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Settled Revenue</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">
            ${metrics?.total_revenue?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] text-slate-500 font-medium">From {metrics?.total_bookings} total customer reservations</p>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Fleet Utilization</span>
            <div className="w-9 h-9 rounded-xl bg-electric-50 text-electric-600 flex items-center justify-center font-bold">
              <BarChart3 className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">
            {metrics?.fleet_utilization_rate}%
          </div>
          <p className="text-[11px] text-slate-500 font-medium">
            {fleet_breakdown?.rented} vehicles currently on the road
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Operational Fleet</span>
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
              <Car className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">
            {metrics?.available_vehicles} <span className="text-sm text-slate-400 font-normal">/ {metrics?.total_vehicles}</span>
          </div>
          <p className="text-[11px] text-teal-600 font-medium">
            {metrics?.available_vehicles} available for immediate customer reservation
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Maintenance & Overdue</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Wrench className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">
            {metrics?.maintenance_vehicles} <span className="text-sm text-amber-500 font-normal">service</span>
          </div>
          <p className="text-[11px] text-slate-500 font-medium">
            {metrics?.overdue_rentals_count} overdue trip(s) flagged
          </p>
        </div>

      </div>

      {/* CHARTS GRID: MONTHLY REVENUE + CATEGORY BREAKDOWN */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Monthly Revenue Chart (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Monthly Revenue Trend</h3>
              <p className="text-xs text-slate-500">Gross billing settled through simulated gateway</p>
            </div>
            <button
              onClick={() => handleExport('bookings')}
              className="text-xs font-bold text-electric-600 hover:text-electric-700 flex items-center space-x-1"
            >
              <span>Export Bookings</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* CSS Bar Chart */}
          <div className="space-y-4 pt-4">
            <div className="flex items-end space-x-3 sm:space-x-6 h-48 border-b border-slate-100 pb-2">
              {monthly_revenue?.map((point, idx) => {
                const heightPct = Math.max(15, Math.round((point.revenue / maxMonthly) * 100));
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center justify-end h-full group relative">
                    {/* Tooltip on hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 bg-slate-900 text-white text-[10px] font-mono py-1 px-2 rounded pointer-events-none whitespace-nowrap shadow-lg">
                      ${point.revenue.toFixed(2)} ({point.bookings_count} bookings)
                    </div>
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full max-w-[40px] bg-gradient-to-t from-electric-600 to-teal-400 rounded-t-xl group-hover:brightness-110 transition-all shadow-sm"
                    ></div>
                    <span className="text-[11px] font-bold text-slate-500 mt-2 font-mono truncate w-full text-center">
                      {point.month}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between text-xs text-slate-400 font-medium">
              <span>Aggregate Monthly Settlements</span>
              <span>100% Calculated via Database Engine</span>
            </div>
          </div>
        </div>

        {/* Category Revenue Distribution (1 Col) */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-900">Revenue by Class</h3>
            <p className="text-xs text-slate-500">Distribution across fleet categories</p>
          </div>

          <div className="space-y-4">
            {category_revenue?.length === 0 ? (
              <p className="text-xs text-slate-400">No category transactions recorded yet.</p>
            ) : (
              category_revenue?.map((cat, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span>{cat.category}</span>
                    <span className="font-mono text-slate-900">${cat.revenue.toFixed(2)} ({cat.percentage}%)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${cat.percentage}%` }}
                      className="h-full bg-electric-600 rounded-full"
                    ></div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Fleet Status Snapshot Pill Box */}
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Fleet Inventory Status</h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-500 block text-[10px]">Available</span>
                <span className="font-bold text-slate-800">{fleet_breakdown?.available} Cars</span>
              </div>
              <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-100">
                <span className="text-blue-600 block text-[10px]">Rented</span>
                <span className="font-bold text-blue-900">{fleet_breakdown?.rented} Cars</span>
              </div>
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-100">
                <span className="text-amber-600 block text-[10px]">Maintenance</span>
                <span className="font-bold text-amber-900">{fleet_breakdown?.maintenance} Cars</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-100 border border-slate-200">
                <span className="text-slate-500 block text-[10px]">Inactive</span>
                <span className="font-bold text-slate-700">{fleet_breakdown?.inactive} Cars</span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* QUICK COMMAND CENTER SHORTCUTS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
        <button
          onClick={() => setActivePage('admin-vehicles')}
          className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm hover:border-electric-500/50 hover:shadow-md transition-all text-left flex items-center justify-between group"
        >
          <div>
            <h4 className="font-bold text-slate-900 group-hover:text-electric-600">Fleet Inventory Manager</h4>
            <p className="text-xs text-slate-500 mt-1">Add new cars, edit pricing, or toggle fleet statuses</p>
          </div>
          <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-electric-600 transition-colors" />
        </button>

        <button
          onClick={() => setActivePage('admin-bookings')}
          className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm hover:border-electric-500/50 hover:shadow-md transition-all text-left flex items-center justify-between group"
        >
          <div>
            <h4 className="font-bold text-slate-900 group-hover:text-electric-600">Bookings & Dispatch</h4>
            <p className="text-xs text-slate-500 mt-1">Check-out vehicles, log returns, and manage driver trips</p>
          </div>
          <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-electric-600 transition-colors" />
        </button>

        <button
          onClick={() => setActivePage('admin-maintenance')}
          className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm hover:border-electric-500/50 hover:shadow-md transition-all text-left flex items-center justify-between group"
        >
          <div>
            <h4 className="font-bold text-slate-900 group-hover:text-electric-600">Maintenance & Servicing</h4>
            <p className="text-xs text-slate-500 mt-1">Schedule brake jobs, track costs, and restore cars to fleet</p>
          </div>
          <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-electric-600 transition-colors" />
        </button>
      </div>

    </div>
  );
}
