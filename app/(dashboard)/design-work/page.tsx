'use client';
import { useEffect, useState } from 'react';
import { DesignWork } from '@/types';
import WorkForm from '@/components/WorkForm';
import { formatDate, formatCurrency, isOverdue, getPaymentStatusColor } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function DesignWorkPage() {
  const [works, setWorks] = useState<DesignWork[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editWork, setEditWork] = useState<DesignWork | undefined>();
  const [showDone, setShowDone] = useState(false);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterPayment, setFilterPayment] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const load = async () => {
    setLoading(true);
    const res = await fetch('/api/design-works');
    const data = await res.json();
    setWorks(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this work?')) return;
    const res = await fetch(`/api/design-works/${id}`, { method: 'DELETE' });
    if (res.ok) { toast.success('Deleted'); load(); }
    else toast.error('Failed to delete');
  };

  const filtered = works.filter((w) => {
    if (!showDone && w.status === 'Done') return false;
    if (search && !w.title.toLowerCase().includes(search.toLowerCase()) && !w.client_name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterCategory && w.category !== filterCategory) return false;
    if (filterPayment && w.payment_status !== filterPayment) return false;
    if (filterStatus && w.status !== filterStatus) return false;
    return true;
  });

  const statusBadge = (w: DesignWork) => {
    const s = isOverdue(w.delivery_date, w.status) ? 'Overdue' : w.status;
    const colors: Record<string, string> = {
      Done: 'bg-green-500', Pending: 'bg-yellow-400', 'In Progress': 'bg-blue-500', Overdue: 'bg-red-500'
    };
    return <span className={`${colors[s] || 'bg-gray-400'} text-white text-xs px-2 py-0.5 rounded-full`}>{s}</span>;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Design Work</h1>
        <button onClick={() => { setEditWork(undefined); setShowForm(true); }}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm">
          + Add New Work
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm flex flex-wrap gap-3">
        <input className="input flex-1 min-w-40" placeholder="Search title/client..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
          <option value="">All Categories</option>
          {['Logo', 'Poster', 'Banner', 'Social Media', 'Other'].map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="input" value={filterPayment} onChange={(e) => setFilterPayment(e.target.value)}>
          <option value="">All Payment</option>
          {['Pending', 'Paid', 'Partial'].map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="input" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          {['Pending', 'In Progress', 'Done'].map((s) => <option key={s}>{s}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} />
          Show Done
        </label>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center p-8 text-gray-400">No works found</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                {['Title', 'Client', 'Category', 'Delivery Date', 'Rate', 'Payment', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-gray-700">
              {filtered.map((w) => (
                <tr key={w.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{w.title}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{w.client_name}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{w.category}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatDate(w.delivery_date)}</td>
                  <td className="px-4 py-3 text-gray-900 dark:text-white font-medium">{formatCurrency(Number(w.rate))}</td>
                  <td className="px-4 py-3"><span className={`${getPaymentStatusColor(w.payment_status)} text-xs px-2 py-0.5 rounded-full`}>{w.payment_status}</span></td>
                  <td className="px-4 py-3">{statusBadge(w)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => { setEditWork(w); setShowForm(true); }} className="text-indigo-600 hover:underline text-xs">Edit</button>
                      <button onClick={() => handleDelete(w.id)} className="text-red-500 hover:underline text-xs">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showForm && <WorkForm work={editWork} onClose={() => setShowForm(false)} onSave={load} />}
    </div>
  );
}
