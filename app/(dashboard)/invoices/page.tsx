'use client';
import { useEffect, useState } from 'react';
import { Invoice } from '@/types';
import { formatDate, formatCurrency } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterTab, setFilterTab] = useState('All');

  const load = async () => {
    setLoading(true);
    const res = await fetch('/api/invoices');
    const data = await res.json();
    setInvoices(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleStatusChange = async (inv: Invoice, newStatus: string) => {
    const res = await fetch(`/api/invoices/${inv.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...inv, payment_status: newStatus }),
    });
    if (res.ok) { toast.success('Status updated'); load(); }
    else toast.error('Failed to update');
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this invoice?')) return;
    const res = await fetch(`/api/invoices/${id}`, { method: 'DELETE' });
    if (res.ok) { toast.success('Deleted'); load(); }
    else toast.error('Failed to delete');
  };

  const filtered = filterTab === 'All' ? invoices : invoices.filter((i) => i.payment_status === filterTab);
  const unpaid = invoices.filter((i) => i.payment_status === 'Pending').reduce((sum, i) => sum + (Number(i.rate) || 0), 0);
  const tabs = ['All', 'Paid', 'Pending', 'Partial'];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Invoices</h1>

      {unpaid > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
          <p className="text-red-700 dark:text-red-400 font-medium">Total Unpaid: {formatCurrency(unpaid)}</p>
        </div>
      )}

      <div className="flex gap-2">
        {tabs.map((t) => (
          <button key={t} onClick={() => setFilterTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filterTab === t ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50'}`}>
            {t}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center p-8 text-gray-400">No invoices found</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                {['Invoice #', 'Client', 'Title', 'Rate', 'Payment Status', 'Delivery Date', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-gray-700">
              {filtered.map((inv) => (
                <tr key={inv.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="px-4 py-3 font-mono text-gray-900 dark:text-white">{inv.invoice_number}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{inv.client_name}</td>
                  <td className="px-4 py-3 text-gray-900 dark:text-white">{inv.title}</td>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{formatCurrency(Number(inv.rate))}</td>
                  <td className="px-4 py-3">
                    <select
                      value={inv.payment_status}
                      onChange={(e) => handleStatusChange(inv, e.target.value)}
                      className="text-xs border dark:border-gray-600 rounded-lg px-2 py-1 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      {['Pending', 'Paid', 'Partial'].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatDate(inv.delivery_date)}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleDelete(inv.id)} className="text-red-500 hover:underline text-xs">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
