import React, { useState, useEffect } from 'react';
import { 
  Wrench, Plus, CheckCircle2, Clock, Calendar, 
  DollarSign, Car, AlertTriangle, X, Shield 
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function AdminMaintenancePage() {
  const { success, error } = useToast();
  const [records, setRecords] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [serviceType, setServiceType] = useState('Oil Change & Filter');
  const [description, setDescription] = useState('');
  const [cost, setCost] = useState(150);
  const [serviceDate, setServiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [maintenanceStatus, setMaintenanceStatus] = useState('in_progress');
  const [technicianNotes, setTechnicianNotes] = useState('');
  const [autoSetStatus, setAutoSetStatus] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [maintData, vehData] = await Promise.all([
        api.adminGetMaintenance(statusFilter === 'all' ? '' : statusFilter),
        api.getVehicles({ include_all_statuses: true }),
      ]);
      setRecords(maintData);
      setVehicles(vehData);
      if (vehData.length > 0 && !selectedVehicleId) {
        setSelectedVehicleId(vehData[0].id);
      }
    } catch (err) {
      error(err.message || 'Failed to load maintenance records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

  const handleCreateMaintenance = async (e) => {
    e.preventDefault();
    if (!selectedVehicleId) {
      error('Please select a vehicle.');
      return;
    }

    try {
      setSaving(true);
      await api.adminCreateMaintenance(
        {
          vehicle_id: selectedVehicleId,
          service_type: serviceType,
          description: description || serviceType,
          cost: Number(cost),
          service_date: serviceDate,
          status: maintenanceStatus,
          technician_notes: technicianNotes || undefined,
        },
        autoSetStatus
      );

      success('Maintenance record logged. Vehicle status synchronized.');
      setModalOpen(false);
      setDescription('');
      setTechnicianNotes('');
      fetchData();
    } catch (err) {
      error(err.message || 'Failed to create maintenance log.');
    } finally {
      setSaving(false);
    }
  };

  const handleCompleteService = async (id) => {
    try {
      await api.adminUpdateMaintenance(id, {
        status: 'completed',
        completed_date: new Date().toISOString().split('T')[0],
      });
      success('Service marked as completed! Vehicle returned to available fleet.');
      fetchData();
    } catch (err) {
      error(err.message || 'Failed to update service record.');
    }
  };

  const servicePresets = [
    'Oil Change & Fluid Service',
    'Brake Inspection & Pad Replacement',
    'Tire Rotation & Wheel Alignment',
    'Comprehensive EV Battery Diagnostic',
    'Transmission Flush & Inspection',
    'Air Conditioning & Cabin Filter',
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Fleet Maintenance & Servicing</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Log technical repairs, monitor operational servicing expenses, and track fleet safety compliance
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="px-5 py-2.5 rounded-xl bg-electric-600 hover:bg-electric-500 font-bold text-xs text-white shadow-glow flex items-center space-x-2 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Log Maintenance Job</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {['all', 'in_progress', 'scheduled', 'completed'].map((tab) => (
          <button
            key={tab}
            onClick={() => setStatusFilter(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all ${
              statusFilter === tab
                ? 'bg-navy-900 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Records Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-slate-100 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-16 text-slate-400 text-sm">
            No maintenance records found for the selected filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-4">Vehicle</th>
                  <th className="py-3.5 px-4">Plate</th>
                  <th className="py-3.5 px-4">Service Type & Notes</th>
                  <th className="py-3.5 px-4 text-right">Job Cost</th>
                  <th className="py-3.5 px-4">Service Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {records.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
                    
                    {/* Vehicle */}
                    <td className="py-3.5 px-4 font-bold text-slate-900 flex items-center space-x-3">
                      {r.vehicle?.image_url && (
                        <img
                          src={r.vehicle.image_url}
                          alt={r.vehicle.model}
                          className="w-10 h-8 object-cover rounded-lg border border-slate-200 flex-shrink-0"
                        />
                      )}
                      <div>
                        <div>{r.vehicle ? `${r.vehicle.year} ${r.vehicle.make} ${r.vehicle.model}` : 'Vehicle'}</div>
                        <div className="text-[11px] text-slate-400">{r.vehicle?.category}</div>
                      </div>
                    </td>

                    {/* Plate */}
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                      <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
                        {r.vehicle?.license_plate || 'N/A'}
                      </span>
                    </td>

                    {/* Service Type */}
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-semibold text-slate-900">{r.service_type}</div>
                      <div className="text-[11px] text-slate-500 truncate">{r.description}</div>
                      {r.technician_notes && (
                        <div className="text-[10px] text-teal-700 italic">Notes: {r.technician_notes}</div>
                      )}
                    </td>

                    {/* Cost */}
                    <td className="py-3.5 px-4 text-right font-black text-slate-900">
                      ${r.cost.toFixed(2)}
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      <div>Logged: {r.service_date}</div>
                      {r.completed_date && (
                        <div className="text-[10px] text-emerald-600">Done: {r.completed_date}</div>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        r.status === 'completed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        r.status === 'in_progress' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                        'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}>
                        {r.status.replace('_', ' ')}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-4 text-right">
                      {r.status !== 'completed' && (
                        <button
                          onClick={() => handleCompleteService(r.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] shadow-sm transition-all"
                        >
                          Mark Completed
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

      {/* LOG SERVICE MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 sm:p-8 space-y-6">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
                <Wrench className="w-5 h-5 text-electric-600" />
                <span>Log Fleet Maintenance Event</span>
              </h3>
              <button onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400 hover:text-slate-600" />
              </button>
            </div>

            <form onSubmit={handleCreateMaintenance} className="space-y-4 text-xs">
              
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Select Fleet Asset</label>
                <select
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-semibold bg-slate-50"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.year} {v.make} {v.model} ({v.license_plate}) - Current: {v.status}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Service Type</label>
                <select
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-semibold mb-2"
                >
                  {servicePresets.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                  <option value="Custom Service">Custom / Other Inspection</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Estimated Cost ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Service Date</label>
                  <input
                    type="date"
                    required
                    value={serviceDate}
                    onChange={(e) => setServiceDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Status</label>
                <select
                  value={maintenanceStatus}
                  onChange={(e) => setMaintenanceStatus(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 font-bold"
                >
                  <option value="in_progress">In Progress</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Description / Diagnostic Findings</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detail work performed or parts replaced..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                ></textarea>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Technician Notes</label>
                <input
                  type="text"
                  value={technicianNotes}
                  onChange={(e) => setTechnicianNotes(e.target.value)}
                  placeholder="e.g. Lead Technician: Marcus (Bay 2)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                />
              </div>

              {/* Auto Sync Toggle */}
              <label className="flex items-center space-x-2 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoSetStatus}
                  onChange={(e) => setAutoSetStatus(e.target.checked)}
                  className="w-4 h-4 text-electric-600 rounded"
                />
                <span className="font-semibold text-slate-700">
                  Automatically set vehicle status to "maintenance" while job is active
                </span>
              </label>

              <div className="pt-4 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-electric-600 hover:bg-electric-500 text-white font-bold shadow-md disabled:opacity-50"
                >
                  {saving ? 'Logging...' : 'Save Maintenance Job'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
