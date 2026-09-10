import React, { useEffect, useState } from 'react';
import {
  FileCheck,
  Clock,
  CheckCircle2,
  DollarSign,
  CalendarDays,
  Bed,
  Users,
  CreditCard,
  ArrowUpRight,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { DashboardStats, Booking } from '../../types';
import { fetchAdminStats, fetchAdminBookings, updateBookingStatus } from '../../lib/api';
import { AdminTab } from './AdminLayout';

interface AdminDashboardProps {
  onNavigate: (tab: AdminTab) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, b] = await Promise.all([
        fetchAdminStats(),
        fetchAdminBookings()
      ]);
      setStats(s);
      setRecentBookings(b.slice(0, 5));
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (bookingId: string, newStatus: string) => {
    try {
      await updateBookingStatus(bookingId, newStatus);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="p-6 rounded-2xl bg-rose-950/40 border border-rose-800 text-rose-200">
        <div className="flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-rose-400" />
          <span className="font-semibold">Error Loading Dashboard</span>
        </div>
        <p className="text-xs mt-1">{error}</p>
        <button
          onClick={loadData}
          className="mt-4 px-4 py-2 rounded-xl bg-rose-700 text-white text-xs font-semibold"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome & Overview Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-white">
            Agency Management Overview
          </h1>
          <p className="text-stone-400 text-xs sm:text-sm mt-1">
            Real-time bookings, PayHero M-Pesa transactions, and tourism catalogue metrics.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => onNavigate('bookings')}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow transition-colors flex items-center space-x-1.5 cursor-pointer"
          >
            <span>Manage All Bookings</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Bookings */}
        <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 shadow-md flex items-center justify-between">
          <div>
            <span className="text-xs uppercase font-bold tracking-wider text-stone-400">Total Bookings</span>
            <div className="text-2xl sm:text-3xl font-bold text-white mt-1">
              {stats.totalBookings}
            </div>
            <span className="text-[11px] text-stone-500">Reservations logged</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
            <FileCheck className="w-6 h-6" />
          </div>
        </div>

        {/* Confirmed Bookings */}
        <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 shadow-md flex items-center justify-between">
          <div>
            <span className="text-xs uppercase font-bold tracking-wider text-stone-400">Confirmed & Paid</span>
            <div className="text-2xl sm:text-3xl font-bold text-emerald-400 mt-1">
              {stats.confirmedBookings}
            </div>
            <span className="text-[11px] text-emerald-500/80">Active itineraries</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        {/* Pending Bookings */}
        <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 shadow-md flex items-center justify-between">
          <div>
            <span className="text-xs uppercase font-bold tracking-wider text-stone-400">Pending Bookings</span>
            <div className="text-2xl sm:text-3xl font-bold text-amber-400 mt-1">
              {stats.pendingBookings}
            </div>
            <span className="text-[11px] text-amber-500/80">Awaiting payment</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* Total Revenue KES */}
        <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 shadow-md flex items-center justify-between">
          <div>
            <span className="text-xs uppercase font-bold tracking-wider text-stone-400">Total Revenue (KES)</span>
            <div className="text-xl sm:text-2xl font-bold text-white mt-1">
              KES {stats.totalRevenue.toLocaleString()}
            </div>
            <span className="text-[11px] text-emerald-400">PayHero Verified</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Secondary Resource Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div
          onClick={() => onNavigate('packages')}
          className="p-4 rounded-xl bg-stone-900/60 border border-stone-800 hover:border-amber-500/40 cursor-pointer transition-colors"
        >
          <div className="flex items-center space-x-2 text-stone-400 text-xs mb-1">
            <CalendarDays className="w-4 h-4 text-amber-500" />
            <span>Tour Packages</span>
          </div>
          <span className="text-xl font-bold text-white">{stats.totalPackages}</span>
        </div>

        <div
          onClick={() => onNavigate('accommodations')}
          className="p-4 rounded-xl bg-stone-900/60 border border-stone-800 hover:border-amber-500/40 cursor-pointer transition-colors"
        >
          <div className="flex items-center space-x-2 text-stone-400 text-xs mb-1">
            <Bed className="w-4 h-4 text-amber-500" />
            <span>Accommodations</span>
          </div>
          <span className="text-xl font-bold text-white">{stats.totalAccommodations}</span>
        </div>

        <div
          onClick={() => onNavigate('customers')}
          className="p-4 rounded-xl bg-stone-900/60 border border-stone-800 hover:border-amber-500/40 cursor-pointer transition-colors"
        >
          <div className="flex items-center space-x-2 text-stone-400 text-xs mb-1">
            <Users className="w-4 h-4 text-blue-400" />
            <span>Registered Guests</span>
          </div>
          <span className="text-xl font-bold text-white">{stats.totalCustomers}</span>
        </div>

        <div
          onClick={() => onNavigate('payments')}
          className="p-4 rounded-xl bg-stone-900/60 border border-stone-800 hover:border-amber-500/40 cursor-pointer transition-colors"
        >
          <div className="flex items-center space-x-2 text-stone-400 text-xs mb-1">
            <CreditCard className="w-4 h-4 text-emerald-400" />
            <span>Payment Records</span>
          </div>
          <span className="text-xl font-bold text-white">{stats.totalPayments}</span>
        </div>
      </div>

      {/* Recent Bookings Table */}
      <div className="rounded-2xl bg-stone-900 border border-stone-800 shadow-xl overflow-hidden">
        <div className="p-5 border-b border-stone-800 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-white text-base">Recent Safari Reservations</h3>
            <p className="text-xs text-stone-400">Latest customer booking requests and statuses</p>
          </div>
          <button
            onClick={() => onNavigate('bookings')}
            className="text-xs text-amber-500 hover:text-amber-400 font-semibold cursor-pointer"
          >
            View All →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-stone-300">
            <thead className="bg-stone-950 text-stone-400 uppercase font-semibold text-[11px] border-b border-stone-800">
              <tr>
                <th className="p-4">Ref ID</th>
                <th className="p-4">Guest</th>
                <th className="p-4">Tour / Item</th>
                <th className="p-4">Travel Date</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Status</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800">
              {recentBookings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-stone-500">
                    No reservations recorded yet.
                  </td>
                </tr>
              ) : (
                recentBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-stone-800/40 transition-colors">
                    <td className="p-4 font-mono font-semibold text-amber-400">
                      {b.id}
                    </td>
                    <td className="p-4">
                      <div className="font-semibold text-white">{b.customer_name}</div>
                      <div className="text-stone-400 text-[11px]">{b.customer_phone}</div>
                    </td>
                    <td className="p-4 text-stone-200">
                      {b.item_name}
                      <span className="block text-[11px] text-stone-400">
                        {b.num_people} person(s)
                      </span>
                    </td>
                    <td className="p-4">{b.start_date}</td>
                    <td className="p-4 font-bold text-white">
                      KES {b.total_amount.toLocaleString()}
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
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
                        className="bg-stone-800 border border-stone-700 rounded-lg px-2 py-1 text-xs text-white focus:outline-none focus:border-amber-500 cursor-pointer"
                      >
                        <option value="New">New</option>
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => onNavigate('bookings')}
                        className="text-amber-500 hover:text-amber-400 font-semibold cursor-pointer"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
