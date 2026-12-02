import React, { useState } from 'react';
import { 
  CreditCard, ShieldCheck, Lock, AlertTriangle, 
  CheckCircle2, Loader2, Sparkles, X 
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function SimulatedPaymentModal({ booking, onClose, onSuccess }) {
  const { success, error } = useToast();
  
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardHolder, setCardHolder] = useState('Alex Morgan');
  const [expiryMonth, setExpiryMonth] = useState('12');
  const [expiryYear, setExpiryYear] = useState('28');
  const [cvv, setCvv] = useState('123');
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');

  const fillTestCard = (type) => {
    if (type === 'visa') {
      setPaymentMethod('Credit Card');
      setCardNumber('4242 4242 4242 4242');
      setCardHolder('Alex Morgan');
      setExpiryMonth('12');
      setExpiryYear('28');
      setCvv('789');
    } else if (type === 'mastercard') {
      setPaymentMethod('Credit Card');
      setCardNumber('5555 5555 5555 4444');
      setCardHolder('David Kim');
      setExpiryMonth('08');
      setExpiryYear('29');
      setCvv('321');
    } else if (type === 'decline') {
      setPaymentMethod('Credit Card');
      setCardNumber('4000 0000 0000 0000');
      setCardHolder('Declined User');
      setExpiryMonth('01');
      setExpiryYear('26');
      setCvv('000');
    }
  };

  const handlePay = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setProcessingStep('Encrypting payment token...');

    try {
      await new Promise((r) => setTimeout(r, 600));
      setProcessingStep('Connecting to simulated banking gateway...');
      await new Promise((r) => setTimeout(r, 700));
      setProcessingStep('Authorizing funds & issuing reservation...');

      const paymentRecord = await api.checkoutPayment({
        booking_id: booking.id,
        payment_method: paymentMethod,
        card_number: cardNumber,
        card_holder: cardHolder,
        expiry_month: expiryMonth,
        expiry_year: expiryYear,
        cvv: cvv,
      });

      await new Promise((r) => setTimeout(r, 400));
      setIsProcessing(false);
      success('Simulated Payment Approved! Your vehicle reservation is confirmed.');
      onSuccess(paymentRecord);
    } catch (err) {
      setIsProcessing(false);
      setProcessingStep('');
      error(err.message || 'Payment processing failed.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Development Banner Warning */}
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 px-6 py-2.5 text-white flex items-center justify-between text-xs font-semibold shadow-inner">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>Simulated Payment Gateway (Test Mode) - No actual money charged</span>
          </div>
          <span className="uppercase text-[10px] tracking-widest bg-amber-700/50 px-2 py-0.5 rounded font-mono">
            SANDBOX
          </span>
        </div>

        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
              <Lock className="w-5 h-5 text-electric-600" />
              <span>Secure Vehicle Checkout</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Ref: <span className="font-mono font-semibold text-slate-700">{booking.booking_reference}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Test Card Quick Fill Bar */}
        <div className="px-6 py-3 bg-blue-50/60 border-b border-blue-100 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-electric-900 flex items-center">
            <Sparkles className="w-3.5 h-3.5 text-electric-600 mr-1" />
            Quick Test Cards:
          </span>
          <div className="flex items-center space-x-1.5">
            <button
              type="button"
              onClick={() => fillTestCard('visa')}
              className="px-2.5 py-1 bg-white border border-blue-200 rounded-md text-[11px] font-semibold text-electric-700 hover:bg-blue-100 shadow-sm"
            >
              Visa (Success)
            </button>
            <button
              type="button"
              onClick={() => fillTestCard('mastercard')}
              className="px-2.5 py-1 bg-white border border-blue-200 rounded-md text-[11px] font-semibold text-electric-700 hover:bg-blue-100 shadow-sm"
            >
              Mastercard (Success)
            </button>
            <button
              type="button"
              onClick={() => fillTestCard('decline')}
              className="px-2.5 py-1 bg-white border border-rose-200 rounded-md text-[11px] font-semibold text-rose-700 hover:bg-rose-50 shadow-sm"
            >
              Simulate Decline
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handlePay} className="p-6 space-y-4">
          
          {/* Amount Due Display */}
          <div className="p-4 rounded-2xl bg-slate-900 text-white flex items-center justify-between shadow-lg">
            <div>
              <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">Total Settlement Due</div>
              <div className="text-2xl font-black text-emerald-400 mt-0.5">${booking.total_price.toFixed(2)} USD</div>
            </div>
            <div className="text-right text-xs text-slate-400">
              <div>{booking.total_days} Day Rental</div>
              <div className="text-slate-300 font-medium">{booking.start_date} → {booking.end_date}</div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
              Payment Method
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['Credit Card', 'Apple Pay', 'PayPal'].map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all flex items-center justify-center space-x-1.5 ${
                    paymentMethod === method
                      ? 'border-electric-600 bg-electric-50 text-electric-700 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>{method}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Card Details Form */}
          <div className="space-y-3 pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cardholder Full Name
              </label>
              <input
                type="text"
                required
                value={cardHolder}
                onChange={(e) => setCardHolder(e.target.value)}
                placeholder="Jane Doe"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500 font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Card Number
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="4242 4242 4242 4242"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500 font-mono font-medium"
                />
                <CreditCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Month
                </label>
                <input
                  type="text"
                  maxLength={2}
                  required
                  value={expiryMonth}
                  onChange={(e) => setExpiryMonth(e.target.value)}
                  placeholder="MM"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-center focus:outline-none focus:ring-2 focus:ring-electric-500 font-mono font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Year
                </label>
                <input
                  type="text"
                  maxLength={2}
                  required
                  value={expiryYear}
                  onChange={(e) => setExpiryYear(e.target.value)}
                  placeholder="YY"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-center focus:outline-none focus:ring-2 focus:ring-electric-500 font-mono font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  CVV / CVC
                </label>
                <input
                  type="password"
                  maxLength={4}
                  required
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value)}
                  placeholder="•••"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-center focus:outline-none focus:ring-2 focus:ring-electric-500 font-mono font-medium"
                />
              </div>
            </div>
          </div>

          {/* Processing State Indicator */}
          {isProcessing && (
            <div className="p-3 bg-slate-900 text-white rounded-xl flex items-center space-x-3 text-xs animate-pulse">
              <Loader2 className="w-4 h-4 text-electric-400 animate-spin flex-shrink-0" />
              <span>{processingStep}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-2 flex items-center space-x-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="w-1/3 py-3 rounded-xl border border-slate-200 font-semibold text-sm text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isProcessing}
              className="w-2/3 py-3 rounded-xl bg-electric-600 hover:bg-electric-500 font-bold text-sm text-white shadow-glow hover:scale-[1.01] transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Confirm & Authorize ${booking.total_price.toFixed(2)}</span>
                </>
              )}
            </button>
          </div>

          <div className="text-[11px] text-center text-slate-400 flex items-center justify-center space-x-1 pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>256-Bit SSL Encrypted Mock Transmission. Safe Development Sandbox.</span>
          </div>
        </form>
      </div>
    </div>
  );
}
