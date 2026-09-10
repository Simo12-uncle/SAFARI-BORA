import React, { useState, useEffect } from 'react';
import { Users, Phone, Mail, DollarSign, Calendar, Loader2 } from 'lucide-react';
import { Customer } from '../../types';
import { fetchAdminCustomers } from '../../lib/api';

export const AdminCustomers: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const data = await fetchAdminCustomers();
        setCustomers(data);
      } catch (err: any) {
        alert(err.message || 'Failed to load customers');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif text-white">
          Registered Guests & Travelers
        </h1>
        <p className="text-xs text-stone-400 mt-0.5">
          Directory of safari clients with booking counts and lifetime spend in Kenyan Shillings.
        </p>
      </div>

      <div className="rounded-2xl bg-stone-900 border border-stone-800 shadow-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-stone-400">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-amber-500" />
            <span className="text-xs mt-2 block">Loading guest directory...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-300">
              <thead className="bg-stone-950 text-stone-400 uppercase font-semibold text-[11px] border-b border-stone-800">
                <tr>
                  <th className="p-4">Customer Name</th>
                  <th className="p-4">Phone Number</th>
                  <th className="p-4">Email Address</th>
                  <th className="p-4">Total Bookings</th>
                  <th className="p-4">Total Spent (KES)</th>
                  <th className="p-4">First Registered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-800">
                {customers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-stone-500">
                      No customer records recorded yet.
                    </td>
                  </tr>
                ) : (
                  customers.map((c) => (
                    <tr key={c.id} className="hover:bg-stone-800/40 transition-colors">
                      <td className="p-4 font-semibold text-white flex items-center space-x-2">
                        <div className="w-8 h-8 rounded-full bg-amber-600/20 text-amber-400 flex items-center justify-center font-bold">
                          {c.name.charAt(0).toUpperCase()}
                        </div>
                        <span>{c.name}</span>
                      </td>
                      <td className="p-4 text-stone-300">
                        <span className="flex items-center space-x-1">
                          <Phone className="w-3.5 h-3.5 text-stone-500" />
                          <span>{c.phone}</span>
                        </span>
                      </td>
                      <td className="p-4 text-stone-300">
                        <span className="flex items-center space-x-1">
                          <Mail className="w-3.5 h-3.5 text-stone-500" />
                          <span>{c.email}</span>
                        </span>
                      </td>
                      <td className="p-4 font-semibold text-white">
                        {c.total_bookings} safari(s)
                      </td>
                      <td className="p-4 font-bold text-amber-400">
                        KES {c.total_spent.toLocaleString()}
                      </td>
                      <td className="p-4 text-stone-400">
                        {new Date(c.created_at).toLocaleDateString()}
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
