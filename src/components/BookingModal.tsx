import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Calendar,
  Users,
  Phone,
  Mail,
  User,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Printer,
  Smartphone
} from 'lucide-react';
import { Destination, TourPackage, Accommodation } from '../types';
import { createBooking, initiatePayment, checkPaymentStatus } from '../lib/api';

export type BookingItemType = 'tour' | 'accommodation' | 'destination';

export interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialItem?: {
    type: BookingItemType;
    item: TourPackage | Accommodation | Destination;
  } | null;
  packages: TourPackage[];
  accommodations: Accommodation[];
  destinations: Destination[];
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  initialItem,
  packages,
  accommodations,
  destinations
}) => {
  // Modal Step: 'form' -> 'summary' -> 'payment' -> 'waiting' -> 'confirmed' | 'failed'
  const [step, setStep] = useState<'form' | 'summary' | 'payment' | 'waiting' | 'confirmed' | 'failed'>('form');

  // Selected item state
  const [itemType, setItemType] = useState<BookingItemType>('tour');
  const [selectedItemId, setSelectedItemId] = useState<string>('');

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [numPeople, setNumPeople] = useState<number>(2);
  const [specialRequests, setSpecialRequests] = useState('');

  // M-Pesa Phone for PayHero
  const [mpesaPhone, setMpesaPhone] = useState('');

  // State after booking created
  const [bookingId, setBookingId] = useState<string>('');
  const [paymentId, setPaymentId] = useState<string>('');
  const [payheroResult, setPayheroResult] = useState<any>(null);
  const [confirmedData, setConfirmedData] = useState<any>(null);

  // Status & Error handling
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const pollIntervalRef = useRef<any>(null);

  // Initialize selected item on open
  useEffect(() => {
    if (isOpen) {
      setStep('form');
      setErrorMessage(null);
      setConfirmedData(null);

      if (initialItem) {
        setItemType(initialItem.type);
        setSelectedItemId(initialItem.item.id);
      } else if (packages.length > 0) {
        setItemType('tour');
        setSelectedItemId(packages[0].id);
      }

      // Default travel date to 7 days from now
      const d = new Date();
      d.setDate(d.getDate() + 7);
      const defStart = d.toISOString().split('T')[0];
      setStartDate(defStart);

      const dEnd = new Date(d);
      dEnd.setDate(dEnd.getDate() + 3);
      setEndDate(dEnd.toISOString().split('T')[0]);
    } else {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    }
  }, [isOpen, initialItem, packages]);

  // Clean up polling on unmount
  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  // Resolve current active item
  let currentItem: TourPackage | Accommodation | Destination | undefined;
  if (itemType === 'tour') {
    currentItem = packages.find(p => p.id === selectedItemId) || packages[0];
  } else if (itemType === 'accommodation') {
    currentItem = accommodations.find(a => a.id === selectedItemId) || accommodations[0];
  } else {
    currentItem = destinations.find(d => d.id === selectedItemId) || destinations[0];
  }

  // Calculate Total Amount
  const calculateTotal = (): number => {
    if (!currentItem) return 0;
    if (itemType === 'tour') {
      const tour = currentItem as TourPackage;
      return (tour.price || 45000) * Math.max(1, numPeople);
    }
    if (itemType === 'accommodation') {
      const acc = currentItem as Accommodation;
      // Calculate nights if both dates present
      let nights = 1;
      if (startDate && endDate) {
        const start = new Date(startDate).getTime();
        const end = new Date(endDate).getTime();
        const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
        if (diff > 0) nights = diff;
      }
      return (acc.price_per_night || 20000) * nights * Math.max(1, Math.ceil(numPeople / 2));
    }
    // Destination
    const dest = currentItem as Destination;
    return (dest.starting_price || 30000) * Math.max(1, numPeople);
  };

  const totalAmount = calculateTotal();

  // Validate Step 1
  const handleProceedToSummary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone || !email || !startDate) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }
    setErrorMessage(null);
    setMpesaPhone(phone);
    setStep('summary');
  };

  // Create Booking and Proceed to PayHero
  const handleProceedToPayment = async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const res = await createBooking({
        fullName,
        phone,
        email,
        itemType,
        itemId: currentItem ? currentItem.id : 'item',
        itemName: currentItem ? currentItem.name : 'Kenya Safari Experience',
        startDate,
        endDate: itemType === 'accommodation' ? endDate : undefined,
        numPeople,
        specialRequests,
        totalAmount
      });

      setBookingId(res.bookingId);
      setStep('payment');
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to create booking.');
    } finally {
      setLoading(false);
    }
  };

  // Initiate PayHero STK Push
  const handlePayNow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mpesaPhone) {
      setErrorMessage('Please enter an M-Pesa phone number.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const result = await initiatePayment(bookingId, mpesaPhone);
      setPaymentId(result.paymentId);
      setPayheroResult(result.payheroResponse);
      setStep('waiting');

      // Start polling for real PayHero confirmation
      startPollingPaymentStatus(result.paymentId, bookingId);
    } catch (err: any) {
      setErrorMessage(err.message || 'PayHero payment initiation failed.');
    } finally {
      setLoading(false);
    }
  };

  // Poll payment status every 3 seconds
  const startPollingPaymentStatus = (pId: string, bId: string) => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
    }

    pollIntervalRef.current = setInterval(async () => {
      try {
        const data = await checkPaymentStatus(pId || bId);
        if (data.paymentStatus === 'Paid') {
          clearInterval(pollIntervalRef.current);
          setConfirmedData(data);
          setStep('confirmed');
        } else if (data.paymentStatus === 'Failed' || data.paymentStatus === 'Cancelled') {
          clearInterval(pollIntervalRef.current);
          setErrorMessage('M-Pesa payment failed or was cancelled by the user. Please try again.');
          setStep('failed');
        }
      } catch (e) {
        console.error('Polling error:', e);
      }
    }, 3000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      <div
        className="relative w-full max-w-2xl rounded-3xl bg-stone-900 border border-stone-700 shadow-2xl text-stone-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header */}
        <div className="px-6 py-4 border-b border-stone-800 flex items-center justify-between bg-stone-950">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            <h3 className="font-bold text-base sm:text-lg text-white font-serif">
              {step === 'form' && 'Step 1 of 4: Booking Details'}
              {step === 'summary' && 'Step 2 of 4: Booking Summary'}
              {step === 'payment' && 'Step 3 of 4: PayHero M-Pesa Payment'}
              {step === 'waiting' && 'Awaiting M-Pesa Authorization'}
              {step === 'confirmed' && 'Payment Confirmed! Safari Voucher'}
              {step === 'failed' && 'Payment Unsuccessful'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error message alert if any */}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3.5 rounded-xl bg-rose-950/80 border border-rose-600/60 text-rose-200 text-xs sm:text-sm flex items-start space-x-2.5">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* STEP 1: BOOKING FORM */}
        {step === 'form' && (
          <form onSubmit={handleProceedToSummary} className="p-6 space-y-4">
            {/* Category selection if not already chosen */}
            <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-stone-950 border border-stone-800 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setItemType('tour');
                  if (packages.length > 0) setSelectedItemId(packages[0].id);
                }}
                className={`py-2 rounded-lg transition-colors ${itemType === 'tour' ? 'bg-amber-600 text-white shadow' : 'text-stone-400 hover:text-stone-200'}`}
              >
                Tour Packages
              </button>
              <button
                type="button"
                onClick={() => {
                  setItemType('accommodation');
                  if (accommodations.length > 0) setSelectedItemId(accommodations[0].id);
                }}
                className={`py-2 rounded-lg transition-colors ${itemType === 'accommodation' ? 'bg-amber-600 text-white shadow' : 'text-stone-400 hover:text-stone-200'}`}
              >
                Accommodations
              </button>
              <button
                type="button"
                onClick={() => {
                  setItemType('destination');
                  if (destinations.length > 0) setSelectedItemId(destinations[0].id);
                }}
                className={`py-2 rounded-lg transition-colors ${itemType === 'destination' ? 'bg-amber-600 text-white shadow' : 'text-stone-400 hover:text-stone-200'}`}
              >
                Destinations
              </button>
            </div>

            {/* Item Dropdown */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-1">
                Selected Item *
              </label>
              <select
                value={selectedItemId}
                onChange={(e) => setSelectedItemId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
              >
                {itemType === 'tour' &&
                  packages.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.days} Days) - KES {p.price.toLocaleString()}
                    </option>
                  ))}
                {itemType === 'accommodation' &&
                  accommodations.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.room_type}) - KES {a.price_per_night.toLocaleString()}/night
                    </option>
                  ))}
                {itemType === 'destination' &&
                  destinations.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.location}) - From KES {d.starting_price.toLocaleString()}
                    </option>
                  ))}
              </select>
            </div>

            {/* Personal Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dennis Kipchoge"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm placeholder-stone-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-1">
                  Phone Number (M-Pesa) *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  <input
                    type="tel"
                    required
                    placeholder="0712 345 678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm placeholder-stone-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-1">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  placeholder="dennis@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm placeholder-stone-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Dates & Guests */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-1">
                  Travel Date *
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {itemType === 'accommodation' && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-1">
                    Check-out Date *
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                    <input
                      type="date"
                      required
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-1">
                  Travelers / Guests *
                </label>
                <div className="relative">
                  <Users className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  <input
                    type="number"
                    min={1}
                    max={20}
                    required
                    value={numPeople}
                    onChange={(e) => setNumPeople(parseInt(e.target.value, 10) || 1)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-stone-800 border border-stone-700 text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            {/* Special Request */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-1">
                Special Requests (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="Dietary requirements (vegetarian, halal), airport pickup, child booster seat, etc."
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-xs placeholder-stone-500 focus:outline-none focus:border-amber-500 resize-none"
              />
            </div>

            {/* Price Preview & Action */}
            <div className="pt-3 border-t border-stone-800 flex items-center justify-between">
              <div>
                <span className="text-xs text-stone-400 block">Calculated Total</span>
                <span className="text-2xl font-bold text-amber-400">
                  KES {totalAmount.toLocaleString()}
                </span>
              </div>

              <button
                type="submit"
                id="booking-proceed-summary-btn"
                className="px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-sm shadow hover:shadow-amber-600/30 transition-all flex items-center space-x-2 cursor-pointer"
              >
                <span>Continue to Summary</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: BOOKING SUMMARY */}
        {step === 'summary' && (
          <div className="p-6 space-y-5">
            <div className="p-4 rounded-2xl bg-stone-950 border border-stone-800 space-y-3 text-sm">
              <div className="flex justify-between items-start pb-3 border-b border-stone-800">
                <div>
                  <span className="text-[11px] uppercase font-bold text-amber-500">Selected Reservation</span>
                  <h4 className="text-lg font-bold text-white font-serif">{currentItem?.name}</h4>
                  <span className="text-xs text-stone-400">
                    {itemType === 'tour' && `Tour Package • ${(currentItem as TourPackage)?.days} Days`}
                    {itemType === 'accommodation' && `Accommodation • ${(currentItem as Accommodation)?.room_type}`}
                    {itemType === 'destination' && `Destination Expedition • ${(currentItem as Destination)?.location}`}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-stone-400 block">Travelers</span>
                  <span className="font-bold text-white">{numPeople} Person(s)</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs text-stone-300">
                <div>
                  <span className="text-stone-500 block">Primary Traveler:</span>
                  <span className="font-semibold text-white">{fullName}</span>
                </div>
                <div>
                  <span className="text-stone-500 block">Contact Phone:</span>
                  <span className="font-semibold text-white">{phone}</span>
                </div>
                <div>
                  <span className="text-stone-500 block">Email Address:</span>
                  <span className="font-semibold text-white">{email}</span>
                </div>
                <div>
                  <span className="text-stone-500 block">Travel / Check-in Date:</span>
                  <span className="font-semibold text-white">{startDate}</span>
                </div>
                {itemType === 'accommodation' && endDate && (
                  <div>
                    <span className="text-stone-500 block">Check-out Date:</span>
                    <span className="font-semibold text-white">{endDate}</span>
                  </div>
                )}
                {specialRequests && (
                  <div className="col-span-2">
                    <span className="text-stone-500 block">Special Requests:</span>
                    <span className="italic text-stone-300">{specialRequests}</span>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-stone-800 flex justify-between items-center text-base">
                <span className="font-semibold text-stone-300">Grand Total (KES)</span>
                <span className="font-bold text-amber-400 text-xl">
                  KES {totalAmount.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-800/60 text-emerald-200 text-xs flex items-center space-x-3">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>
                Payment is processed exclusively via <strong>PayHero Kenya (M-Pesa STK Push)</strong>. You will receive an instant push notification on your mobile phone to enter your PIN.
              </span>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep('form')}
                className="px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 font-medium text-xs sm:text-sm transition-colors flex items-center space-x-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Edit</span>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={handleProceedToPayment}
                id="summary-proceed-payment-btn"
                className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-sm shadow hover:shadow-emerald-600/30 transition-all flex items-center space-x-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Preparing PayHero...</span>
                  </>
                ) : (
                  <>
                    <span>Proceed to PayHero M-Pesa</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: PAYHERO M-PESA PAYMENT */}
        {step === 'payment' && (
          <form onSubmit={handlePayNow} className="p-6 space-y-5">
            <div className="text-center max-w-md mx-auto">
              <div className="w-14 h-14 rounded-2xl bg-emerald-600/20 text-emerald-400 mx-auto flex items-center justify-center mb-3">
                <Smartphone className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-bold font-serif text-white">
                Pay with M-Pesa
              </h4>
              <p className="text-xs text-stone-300 mt-1">
                Enter your Safaricom M-Pesa registered phone number. You will receive an STK prompt directly on your handset.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-400">Booking Reference:</span>
                <span className="font-mono font-bold text-white">{bookingId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Amount to Pay:</span>
                <span className="font-bold text-emerald-400 text-sm">KES {totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Payment Channel:</span>
                <span className="font-medium text-stone-200">PayHero Kenya M-Pesa Gateway</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-1">
                M-Pesa Phone Number *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-emerald-500 absolute left-3 top-3.5" />
                <input
                  type="tel"
                  required
                  placeholder="0712 345 678 or 254712345678"
                  value={mpesaPhone}
                  onChange={(e) => setMpesaPhone(e.target.value)}
                  className="w-full pl-9 pr-3 py-3 rounded-xl bg-stone-800 border border-stone-700 text-white font-mono text-sm placeholder-stone-500 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <span className="text-[11px] text-stone-400 mt-1 block">
                Accepts Kenyan Safaricom numbers (07XXXXXXXX, 01XXXXXXXX, or 254XXXXXXXX).
              </span>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep('summary')}
                className="px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 font-medium text-xs transition-colors"
              >
                Back
              </button>

              <button
                type="submit"
                disabled={loading}
                id="payhero-pay-now-btn"
                className="px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-sm sm:text-base shadow-lg hover:shadow-emerald-600/40 transition-all flex items-center space-x-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending M-Pesa Prompt...</span>
                  </>
                ) : (
                  <>
                    <span>Pay KES {totalAmount.toLocaleString()}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* STEP 4A: WAITING FOR PAYHERO CONFIRMATION */}
        {step === 'waiting' && (
          <div className="p-8 text-center space-y-6">
            <div className="relative w-20 h-20 mx-auto">
              <div className="absolute inset-0 rounded-full border-4 border-emerald-500/20 animate-ping"></div>
              <div className="relative w-20 h-20 rounded-full bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
                <Smartphone className="w-10 h-10 animate-bounce" />
              </div>
            </div>

            <div>
              <h4 className="text-2xl font-bold font-serif text-white mb-1">
                M-Pesa Prompt Sent to Your Phone!
              </h4>
              <p className="text-stone-300 text-sm max-w-md mx-auto">
                Please check your handset <strong className="text-white">({mpesaPhone})</strong> for the PayHero SIM Toolkit prompt.
              </p>
            </div>

            {/* Instruction steps */}
            <div className="max-w-md mx-auto p-4 rounded-2xl bg-stone-950 border border-stone-800 text-left space-y-2.5 text-xs">
              <div className="flex items-start space-x-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[11px] shrink-0">
                  1
                </span>
                <span className="text-stone-200">
                  Enter your 4-digit <strong>M-Pesa PIN</strong> on your mobile phone.
                </span>
              </div>
              <div className="flex items-start space-x-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[11px] shrink-0">
                  2
                </span>
                <span className="text-stone-200">
                  Verify the payment amount of <strong className="text-amber-400">KES {totalAmount.toLocaleString()}</strong> to PayHero.
                </span>
              </div>
              <div className="flex items-start space-x-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[11px] shrink-0">
                  3
                </span>
                <span className="text-stone-200">
                  Wait right here. This page will automatically update the second PayHero confirms your payment.
                </span>
              </div>
            </div>

            {/* Polling indicator */}
            <div className="flex items-center justify-center space-x-2 text-xs text-amber-400 font-medium">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Awaiting verified callback from PayHero gateway...</span>
            </div>

            {/* Technical diagnostic reference */}
            <div className="text-[11px] text-stone-500 font-mono">
              Booking Ref: {bookingId} • Payment Ref: {paymentId}
              {payheroResult && !payheroResult.credentialsConfigured && (
                <div className="mt-2 text-amber-500/90 text-xs">
                  (PayHero credentials pending in server environment variables: PAYHERO_USERNAME, PAYHERO_PASSWORD, PAYHERO_CHANNEL_ID)
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 4B: PAYMENT CONFIRMED */}
        {step === 'confirmed' && (
          <div className="p-8 space-y-6 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                Booking Confirmed & Paid
              </span>
              <h4 className="text-2xl sm:text-3xl font-bold font-serif text-white mt-2">
                Safari Bora Kenya Tour Voucher
              </h4>
              <p className="text-stone-300 text-xs sm:text-sm mt-1">
                Your M-Pesa payment was verified successfully through PayHero.
              </p>
            </div>

            {/* Receipt Card */}
            <div className="p-5 rounded-2xl bg-stone-950 border border-stone-800 text-left space-y-3 text-xs">
              <div className="flex justify-between border-b border-stone-800 pb-2">
                <span className="text-stone-400">Booking Reference:</span>
                <span className="font-mono font-bold text-amber-400 text-sm">{bookingId}</span>
              </div>
              <div className="flex justify-between border-b border-stone-800 pb-2">
                <span className="text-stone-400">M-Pesa Receipt Number:</span>
                <span className="font-mono font-bold text-emerald-400">{confirmedData?.receiptNumber || 'MPESA-VERIFIED'}</span>
              </div>
              <div className="flex justify-between border-b border-stone-800 pb-2">
                <span className="text-stone-400">Reserved Experience:</span>
                <span className="font-bold text-white">{currentItem?.name}</span>
              </div>
              <div className="flex justify-between border-b border-stone-800 pb-2">
                <span className="text-stone-400">Primary Traveler:</span>
                <span className="font-semibold text-white">{fullName}</span>
              </div>
              <div className="flex justify-between border-b border-stone-800 pb-2">
                <span className="text-stone-400">Travel Date:</span>
                <span className="font-semibold text-white">{startDate}</span>
              </div>
              <div className="flex justify-between border-b border-stone-800 pb-2">
                <span className="text-stone-400">Travelers:</span>
                <span className="font-semibold text-white">{numPeople} Person(s)</span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-stone-400">Amount Paid via PayHero:</span>
                <span className="font-bold text-white text-sm">KES {totalAmount.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-white font-semibold text-xs sm:text-sm flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save Voucher</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs sm:text-sm cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}

        {/* STEP 4C: PAYMENT FAILED */}
        {step === 'failed' && (
          <div className="p-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-rose-500/20 text-rose-400 mx-auto flex items-center justify-center">
              <AlertCircle className="w-10 h-10" />
            </div>

            <div>
              <h4 className="text-2xl font-bold font-serif text-white">
                Payment Was Not Completed
              </h4>
              <p className="text-stone-300 text-xs sm:text-sm mt-1 max-w-sm mx-auto">
                The M-Pesa transaction was cancelled or timed out. Your booking is saved as Pending.
              </p>
            </div>

            <div className="flex items-center justify-center space-x-3">
              <button
                type="button"
                onClick={() => setStep('payment')}
                className="px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-sm cursor-pointer"
              >
                Retry M-Pesa Payment
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 font-semibold text-sm cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
