import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, Loader2, Calendar, Phone, Mail, User, ShieldCheck, Printer } from 'lucide-react';
import { Booking } from '../../types';
import { fetchAdminBookings, updateBookingStatus } from '../../lib/api';

export const AdminBookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminBookings(statusFilter, searchQuery);
      setBookings(data);
    } catch (err: any) {
      alert(err.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadData();
  };

  const handleStatusChange = async (bookingId: string, newStatus: string) => {
    try {
      await updateBookingStatus(bookingId, newStatus);
      await loadData();
      if (selectedBooking && selectedBooking.id === bookingId) {
        setSelectedBooking({ ...selectedBooking, booking_status: newStatus });
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update booking status');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-white">
            Reservations & Bookings
          </h1>
          <p className="text-xs text-stone-400 mt-0.5">
            Manage traveler inquiries, reservation statuses, and PayHero M-Pesa verified transactions.
          </p>
        </div>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-4 rounded-2xl bg-stone-900 border border-stone-800">
        {/* Status Filter Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto text-xs">
          <span className="text-stone-400 text-xs font-semibold mr-1 flex items-center">
            <Filter className="w-3.5 h-3.5 mr-1 text-amber-500" />
            Status:
          </span>
          {['all', 'New', 'Confirmed', 'Pending', 'Completed', 'Cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-amber-600 text-white font-semibold shadow'
                  : 'bg-stone-800 text-stone-300 hover:text-white'
              }`}
            >
              {st === 'all' ? 'All Bookings' : st}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search guest, phone, ref..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-white text-xs placeholder-stone-500 focus:outline-none focus:border-amber-500"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-white text-xs font-semibold border border-stone-700 cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {/* Bookings Table */}
      <div className="rounded-2xl bg-stone-900 border border-stone-800 shadow-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-stone-400">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-amber-500" />
            <span className="text-xs mt-2 block">Loading booking records...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-300">
              <thead className="bg-stone-950 text-stone-400 uppercase font-semibold text-[11px] border-b border-stone-800">
                <tr>
                  <th className="p-4">Reference</th>
                  <th className="p-4">Guest</th>
                  <th className="p-4">Item Booked</th>
                  <th className="p-4">Travel Date</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">M-Pesa Payment</th>
                  <th className="p-4">Booking Status</th>
                  <th className="p-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-800">
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-stone-500">
                      No bookings found for the selected filter.
                    </td>
                  </tr>
                ) : (
                  bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-stone-800/40 transition-colors">
                      <td className="p-4 font-mono font-bold text-amber-400">
                        {b.id}
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-white">{b.customer_name}</div>
                        <div className="text-stone-400 text-[11px]">{b.customer_phone}</div>
                        <div className="text-stone-500 text-[10px]">{b.customer_email}</div>
                      </td>
                      <td className="p-4">
                        <div className="font-medium text-white">{b.item_name}</div>
                        <span className="text-[11px] text-stone-400">
                          {b.num_people} Traveler(s)
                        </span>
                      </td>
                      <td className="p-4 text-stone-200">
                        {b.start_date}
                        {b.end_date && <span className="block text-stone-400 text-[10px]">to {b.end_date}</span>}
                      </td>
                      <td className="p-4 font-bold text-white">
                        KES {b.total_amount.toLocaleString()}
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            b.payment_status === 'Paid'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : b.payment_status === 'Pending'
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          }`}
                        >
                          {b.payment_status}
                        </span>
                      </td>
                      <td className="p-4">
                        <select
                          value={b.booking_status}
                          onChange={(e) => handleStatusChange(b.id, e.target.value)}
                          className="bg-stone-800 border border-stone-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-amber-500 cursor-pointer"
                        >
                          <option value="New">New</option>
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => setSelectedBooking(b)}
                          className="p-1.5 rounded-lg text-stone-300 hover:text-amber-400 hover:bg-stone-800 transition-colors cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-lg rounded-2xl bg-stone-900 border border-stone-700 p-6 shadow-2xl text-stone-100 space-y-4">
            <div className="flex justify-between items-start border-b border-stone-800 pb-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-amber-500">Booking Reference</span>
                <h3 className="text-xl font-bold font-mono text-white">{selectedBooking.id}</h3>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                  selectedBooking.payment_status === 'Paid'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }`}
              >
                Payment: {selectedBooking.payment_status}
              </span>
            </div>

            {/* Guest Info */}
            <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 space-y-2 text-xs">
              <h4 className="font-bold text-stone-200 uppercase tracking-wider text-[11px] mb-2 flex items-center space-x-1.5">
                <User className="w-3.5 h-3.5 text-amber-500" />
                <span>Traveler Information</span>
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-stone-500 block">Name:</span>
                  <span className="font-semibold text-white">{selectedBooking.customer_name}</span>
                </div>
                <div>
                  <span className="text-stone-500 block">Phone:</span>
                  <span className="font-semibold text-white">{selectedBooking.customer_phone}</span>
                </div>
                <div>
                  <span className="text-stone-500 block">Email:</span>
                  <span className="font-semibold text-white">{selectedBooking.customer_email}</span>
                </div>
                <div>
                  <span className="text-stone-500 block">Travel Party:</span>
                  <span className="font-semibold text-white">{selectedBooking.num_people} Guests</span>
                </div>
              </div>
            </div>

            {/* Tour / Item Details */}
            <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 space-y-2 text-xs">
              <h4 className="font-bold text-stone-200 uppercase tracking-wider text-[11px] mb-2 flex items-center space-x-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-500" />
                <span>Reserved Tour / Item</span>
              </h4>
              <div className="flex justify-between items-center pb-2 border-b border-stone-800">
                <span className="font-bold text-white text-sm">{selectedBooking.item_name}</span>
                <span className="text-xs text-stone-400 uppercase font-medium">{selectedBooking.item_type}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-stone-500 block">Start / Check-in:</span>
                  <span className="font-semibold text-white">{selectedBooking.start_date}</span>
                </div>
                {selectedBooking.end_date && (
                  <div>
                    <span className="text-stone-500 block">End / Check-out:</span>
                    <span className="font-semibold text-white">{selectedBooking.end_date}</span>
                  </div>
                )}
                <div>
                  <span className="text-stone-500 block">Total Amount:</span>
                  <span className="font-bold text-amber-400 text-sm">
                    KES {selectedBooking.total_amount.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-stone-500 block">Created At:</span>
                  <span className="text-stone-400">{new Date(selectedBooking.created_at).toLocaleString()}</span>
                </div>
              </div>

              {selectedBooking.special_requests && (
                <div className="pt-2 border-t border-stone-800">
                  <span className="text-stone-500 block">Special Requests:</span>
                  <p className="italic text-stone-300 mt-0.5">{selectedBooking.special_requests}</p>
                </div>
              )}
            </div>

            {/* Booking Status Selector */}
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center space-x-2 text-xs">
                <span className="text-stone-400">Change Status:</span>
                <select
                  value={selectedBooking.booking_status}
                  onChange={(e) => handleStatusChange(selectedBooking.id, e.target.value)}
                  className="bg-stone-800 border border-stone-700 rounded-lg px-3 py-1.5 text-xs text-white font-medium focus:outline-none focus:border-amber-500 cursor-pointer"
                >
                  <option value="New">New</option>
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold flex items-center space-x-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                  className="px-4 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
