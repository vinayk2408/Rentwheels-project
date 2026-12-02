import React, { useEffect, useState } from 'react';
import { 
  Printer, Download, X, Car, CheckCircle2, 
  ShieldCheck, FileText, Loader2, Calendar 
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function PrintableReceiptModal({ bookingId, onClose }) {
  const { error } = useToast();
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReceipt = async () => {
      try {
        setLoading(true);
        const data = await api.getReceipt(bookingId);
        setReceipt(data);
      } catch (err) {
        error(err.message || 'Failed to load receipt details.');
      } finally {
        setLoading(false);
      }
    };
    if (bookingId) fetchReceipt();
  }, [bookingId]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-8">
        
        {/* Modal Top Bar */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 no-print">
          <div className="flex items-center space-x-2 text-slate-800 font-semibold text-sm">
            <FileText className="w-4 h-4 text-electric-600" />
            <span>Official Rental Invoice & Receipt</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              disabled={loading || !receipt}
              className="px-3.5 py-1.5 rounded-xl bg-electric-600 hover:bg-electric-500 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-sm transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Container */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <Loader2 className="w-8 h-8 text-electric-600 animate-spin" />
            <p className="text-sm text-slate-500 font-medium">Generating digital tax invoice...</p>
          </div>
        ) : !receipt ? (
          <div className="py-16 text-center text-slate-500 text-sm">
            No receipt record available for this booking.
          </div>
        ) : (
          <div id="printable-receipt" className="p-8 space-y-6">
            
            {/* Invoice Header */}
            <div className="flex items-start justify-between pb-6 border-b border-slate-200">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-electric-600 to-teal-500 flex items-center justify-center shadow-md">
                  <Car className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-black tracking-tight text-slate-900">
                    Rent<span className="text-electric-600">Wheels</span>
                  </h1>
                  <p className="text-xs text-slate-500">Fleet Operations & Mobility Services</p>
                </div>
              </div>

              <div className="text-right">
                <div className="inline-block px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-bold uppercase tracking-wider mb-1">
                  PAID IN FULL
                </div>
                <div className="text-xs text-slate-500">Invoice: <span className="font-mono font-bold text-slate-800">{receipt.receipt_number}</span></div>
                <div className="text-xs text-slate-500">Txn: <span className="font-mono text-slate-600">{receipt.transaction_id}</span></div>
                <div className="text-xs text-slate-500">Date: {new Date(receipt.payment_date).toLocaleDateString()}</div>
              </div>
            </div>

            {/* Customer & Vehicle Info Grid */}
            <div className="grid grid-cols-2 gap-6 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
              <div>
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-2 text-slate-400">
                  Billed To
                </h4>
                <p className="font-semibold text-slate-900 text-sm">{receipt.customer_name}</p>
                <p className="text-slate-600">{receipt.customer_email}</p>
                {receipt.customer_phone && <p className="text-slate-600">{receipt.customer_phone}</p>}
                <p className="text-slate-500 mt-1 font-mono">Method: {receipt.payment_method} ({receipt.card_brand} •••• {receipt.card_last4})</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-2 text-slate-400">
                  Reserved Fleet Asset
                </h4>
                <p className="font-semibold text-slate-900 text-sm">{receipt.vehicle_name}</p>
                <p className="text-slate-600 font-mono">Plate: {receipt.license_plate}</p>
                <div className="mt-2 pt-2 border-t border-slate-200 flex items-center space-x-2 text-slate-700">
                  <Calendar className="w-3.5 h-3.5 text-electric-600" />
                  <span>{receipt.pickup_date} → {receipt.return_date} ({receipt.total_days} Days)</span>
                </div>
              </div>
            </div>

            {/* Itemized Financial Charges Table */}
            <div>
              <h4 className="font-bold text-slate-800 text-sm mb-3">Itemized Rental Breakdown</h4>
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-4">Description</th>
                      <th className="py-2.5 px-4 text-center">Quantity / Days</th>
                      <th className="py-2.5 px-4 text-right">Unit Rate</th>
                      <th className="py-2.5 px-4 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr>
                      <td className="py-3 px-4 font-medium">Vehicle Base Rental Rate ({receipt.vehicle_name})</td>
                      <td className="py-3 px-4 text-center">{receipt.total_days} days</td>
                      <td className="py-3 px-4 text-right">${receipt.daily_rate.toFixed(2)}</td>
                      <td className="py-3 px-4 text-right font-semibold">${receipt.subtotal.toFixed(2)}</td>
                    </tr>
                    {receipt.insurance_fee > 0 && (
                      <tr>
                        <td className="py-3 px-4 font-medium">Comprehensive Collision & Liability Coverage</td>
                        <td className="py-3 px-4 text-center">{receipt.total_days} days</td>
                        <td className="py-3 px-4 text-right">$25.00</td>
                        <td className="py-3 px-4 text-right font-semibold">${receipt.insurance_fee.toFixed(2)}</td>
                      </tr>
                    )}
                    {receipt.roadside_assistance_fee > 0 && (
                      <tr>
                        <td className="py-3 px-4 font-medium">24/7 Nationwide Roadside Assistance Protection</td>
                        <td className="py-3 px-4 text-center">{receipt.total_days} days</td>
                        <td className="py-3 px-4 text-right">$10.00</td>
                        <td className="py-3 px-4 text-right font-semibold">${receipt.roadside_assistance_fee.toFixed(2)}</td>
                      </tr>
                    )}
                    <tr>
                      <td className="py-3 px-4 font-medium">Platform & Fleet Administration Service Fee</td>
                      <td className="py-3 px-4 text-center">1 flat</td>
                      <td className="py-3 px-4 text-right">${receipt.service_fee.toFixed(2)}</td>
                      <td className="py-3 px-4 text-right font-semibold">${receipt.service_fee.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-medium">State & Municipal Rental Surcharge Tax (10%)</td>
                      <td className="py-3 px-4 text-center">Tax rate</td>
                      <td className="py-3 px-4 text-right">10%</td>
                      <td className="py-3 px-4 text-right font-semibold">${receipt.tax_amount.toFixed(2)}</td>
                    </tr>
                  </tbody>
                  <tfoot className="bg-slate-900 text-white font-bold">
                    <tr>
                      <td colSpan={3} className="py-3 px-4 text-right uppercase tracking-wider text-xs text-slate-300">
                        Total Amount Paid
                      </td>
                      <td className="py-3 px-4 text-right text-base text-emerald-400">
                        ${receipt.total_paid.toFixed(2)} USD
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Footer / Terms */}
            <div className="pt-4 border-t border-slate-200 text-[11px] text-slate-400 leading-relaxed space-y-1">
              <p>RentWheels Automotive Mobility Inc. • 100 Fleet Boulevard, Suite 500 • www.rentwheels.com</p>
              <p>Thank you for choosing RentWheels. Please retain this receipt for warranty and vehicle check-out validation.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
