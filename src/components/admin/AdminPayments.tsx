import React, { useState, useEffect } from 'react';
import { CreditCard, ShieldCheck, Phone, CheckCircle2, Clock, AlertCircle, Loader2 } from 'lucide-react';
import { Payment } from '../../types';
import { fetchAdminPayments } from '../../lib/api';

export const AdminPayments: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const data = await fetchAdminPayments();
        setPayments(data);
      } catch (err: any) {
        alert(err.message || 'Failed to load payments');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-white">
            PayHero M-Pesa Transactions
          </h1>
          <p className="text-xs text-stone-400 mt-0.5">
            Audit logs of live PayHero payment requests, Checkout IDs, and M-Pesa receipts.
          </p>
        </div>
        <div className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>PayHero Verified Gateway Only</span>
        </div>
      </div>

      {/* Security note */}
      <div className="p-4 rounded-2xl bg-stone-900 border border-stone-800 text-xs text-stone-300 flex items-start space-x-3">
        <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-white">Cryptographic Transaction Integrity:</span> Payments are marked as "Paid" exclusively when confirmed by the PayHero Kenyan M-Pesa API callback webhook (`/api/public/payments/payhero-callback`). Manual tampering or simulated overrides are disabled to ensure financial audit accuracy.
        </div>
      </div>

      {/* Payments Table */}
      <div className="rounded-2xl bg-stone-900 border border-stone-800 shadow-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-stone-400">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-amber-500" />
            <span className="text-xs mt-2 block">Loading payment transactions...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-300">
              <thead className="bg-stone-950 text-stone-400 uppercase font-semibold text-[11px] border-b border-stone-800">
                <tr>
                  <th className="p-4">Payment ID</th>
                  <th className="p-4">Booking Ref</th>
                  <th className="p-4">Guest</th>
                  <th className="p-4">M-Pesa Number</th>
                  <th className="p-4">Amount (KES)</th>
                  <th className="p-4">PayHero Ref</th>
                  <th className="p-4">M-Pesa Receipt</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-800">
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="p-8 text-center text-stone-500">
                      No payment records found.
                    </td>
                  </tr>
                ) : (
                  payments.map((p) => (
                    <tr key={p.id} className="hover:bg-stone-800/40 transition-colors">
                      <td className="p-4 font-mono text-amber-400 font-semibold">
                        {p.id}
                      </td>
                      <td className="p-4 font-mono text-stone-300 font-medium">
                        {p.booking_id}
                      </td>
                      <td className="p-4 font-semibold text-white">
                        {p.customer_name || 'Guest'}
                      </td>
                      <td className="p-4 font-mono text-stone-300">
                        {p.phone_number}
                      </td>
                      <td className="p-4 font-bold text-white text-sm">
                        KES {p.amount.toLocaleString()}
                      </td>
                      <td className="p-4 font-mono text-[11px] text-stone-400">
                        {p.payhero_reference || 'Pending Request'}
                      </td>
                      <td className="p-4 font-mono font-bold text-emerald-400">
                        {p.mpesa_receipt_number || '—'}
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            p.status === 'Paid'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : p.status === 'Pending'
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          }`}
                        >
                          {p.status === 'Paid' ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : p.status === 'Pending' ? (
                            <Clock className="w-3 h-3" />
                          ) : (
                            <AlertCircle className="w-3 h-3" />
                          )}
                          <span>{p.status}</span>
                        </span>
                      </td>
                      <td className="p-4 text-stone-400 text-[11px]">
                        {new Date(p.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
