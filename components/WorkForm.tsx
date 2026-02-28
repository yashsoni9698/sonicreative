'use client';
import { useState } from 'react';
import { DesignWork } from '@/types';
import toast from 'react-hot-toast';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface Props {
  work?: DesignWork;
  onClose: () => void;
  onSave: () => void;
}

const categories = ['Logo', 'Poster', 'Banner', 'Social Media', 'Other'];
const paymentStatuses = ['Pending', 'Paid', 'Partial'];
const statuses = ['Pending', 'In Progress', 'Done'];

export default function WorkForm({ work, onClose, onSave }: Props) {
  const [form, setForm] = useState({
    title: '', client_name: '', category: 'Logo', rate: '', cost: '',
    invoice_number: '', payment_status: 'Pending', start_date: '',
    delivery_date: '', reminder_time: '', status: 'Pending', description: '',
    ...(work ? { ...work, rate: String(work.rate), cost: String(work.cost) } : {}),
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const profit = (Number(form.rate) || 0) - (Number(form.cost) || 0);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title) e.title = 'Required';
    if (!form.client_name) e.client_name = 'Required';
    if (!form.category) e.category = 'Required';
    if (!form.rate) e.rate = 'Required';
    if (!form.payment_status) e.payment_status = 'Required';
    if (!form.start_date) e.start_date = 'Required';
    if (!form.delivery_date) e.delivery_date = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const url = work ? `/api/design-works/${work.id}` : '/api/design-works';
      const method = work ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, profit }),
      });
      if (res.ok) {
        toast.success(work ? 'Work updated!' : 'Work added!');
        onSave();
        onClose();
      } else {
        toast.error('Failed to save');
      }
    } finally {
      setLoading(false);
    }
  };

  const f = (field: string, value: string) => setForm((p) => ({ ...p, [field]: value }));

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {work ? 'Edit Work' : 'Add New Work'}
          </h2>
          <button onClick={onClose}><XMarkIcon className="w-6 h-6 text-gray-500" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Title */}
            <div>
              <label className="label">Title *</label>
              <input className="input" value={form.title} onChange={(e) => f('title', e.target.value)} />
              {errors.title && <p className="error">{errors.title}</p>}
            </div>
            {/* Client */}
            <div>
              <label className="label">Client Name *</label>
              <input className="input" value={form.client_name} onChange={(e) => f('client_name', e.target.value)} />
              {errors.client_name && <p className="error">{errors.client_name}</p>}
            </div>
            {/* Category */}
            <div>
              <label className="label">Category *</label>
              <select className="input" value={form.category} onChange={(e) => f('category', e.target.value)}>
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            {/* Rate */}
            <div>
              <label className="label">Rate (₹) *</label>
              <input className="input" type="number" value={form.rate} onChange={(e) => f('rate', e.target.value)} />
              {errors.rate && <p className="error">{errors.rate}</p>}
            </div>
            {/* Cost */}
            <div>
              <label className="label">Cost (₹)</label>
              <input className="input" type="number" value={form.cost} onChange={(e) => f('cost', e.target.value)} />
            </div>
            {/* Profit */}
            <div>
              <label className="label">Profit (₹)</label>
              <input className="input bg-gray-50 dark:bg-gray-700" value={profit} readOnly />
            </div>
            {/* Invoice Number */}
            <div>
              <label className="label">Invoice Number</label>
              <input className="input" value={form.invoice_number} onChange={(e) => f('invoice_number', e.target.value)} />
            </div>
            {/* Payment Status */}
            <div>
              <label className="label">Payment Status *</label>
              <select className="input" value={form.payment_status} onChange={(e) => f('payment_status', e.target.value)}>
                {paymentStatuses.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            {/* Start Date */}
            <div>
              <label className="label">Start Date *</label>
              <input className="input" type="date" value={form.start_date} onChange={(e) => f('start_date', e.target.value)} />
              {errors.start_date && <p className="error">{errors.start_date}</p>}
            </div>
            {/* Delivery Date */}
            <div>
              <label className="label">Delivery Date *</label>
              <input className="input" type="date" value={form.delivery_date} onChange={(e) => f('delivery_date', e.target.value)} />
              {errors.delivery_date && <p className="error">{errors.delivery_date}</p>}
            </div>
            {/* Reminder Time */}
            <div>
              <label className="label">Reminder Time</label>
              <input className="input" type="time" value={form.reminder_time} onChange={(e) => f('reminder_time', e.target.value)} />
            </div>
            {/* Status */}
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={(e) => f('status', e.target.value)}>
                {statuses.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          {/* Description */}
          <div>
            <label className="label">Description</label>
            <textarea className="input h-20 resize-none" value={form.description} onChange={(e) => f('description', e.target.value)} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50">
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
