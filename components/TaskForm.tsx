'use client';
import { useState } from 'react';
import { PersonalTask } from '@/types';
import toast from 'react-hot-toast';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface Props {
  task?: PersonalTask;
  onClose: () => void;
  onSave: () => void;
}

const types = ['Grocery', 'Function', 'Personal', 'System', 'Other'];
const recurringTypes = ['Daily', 'Weekly', 'Monthly', 'Yearly'];

export default function TaskForm({ task, onClose, onSave }: Props) {
  const [form, setForm] = useState({
    title: '', type: 'Personal', date: '', reminder_time: '',
    status: 'Pending', is_recurring: false, recurring_type: '',
    ...(task ? { ...task } : {}),
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title) e.title = 'Required';
    if (!form.type) e.type = 'Required';
    if (!form.date) e.date = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const url = task ? `/api/personal-tasks/${task.id}` : '/api/personal-tasks';
      const method = task ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success(task ? 'Task updated!' : 'Task added!');
        onSave();
        onClose();
      } else {
        toast.error('Failed to save');
      }
    } finally {
      setLoading(false);
    }
  };

  const f = (field: string, value: string | boolean) => setForm((p) => ({ ...p, [field]: value }));

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-lg">
        <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {task ? 'Edit Task' : 'Add New Task'}
          </h2>
          <button onClick={onClose}><XMarkIcon className="w-6 h-6 text-gray-500" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="label">Title *</label>
            <input className="input" value={form.title} onChange={(e) => f('title', e.target.value)} />
            {errors.title && <p className="error">{errors.title}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Type *</label>
              <select className="input" value={form.type} onChange={(e) => f('type', e.target.value)}>
                {types.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Date *</label>
              <input className="input" type="date" value={form.date} onChange={(e) => f('date', e.target.value)} />
              {errors.date && <p className="error">{errors.date}</p>}
            </div>
            <div>
              <label className="label">Reminder Time</label>
              <input className="input" type="time" value={form.reminder_time} onChange={(e) => f('reminder_time', e.target.value)} />
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={(e) => f('status', e.target.value)}>
                <option>Pending</option>
                <option>Done</option>
              </select>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="recurring" checked={form.is_recurring}
              onChange={(e) => f('is_recurring', e.target.checked)}
              className="w-4 h-4 rounded border-gray-300" />
            <label htmlFor="recurring" className="text-sm text-gray-700 dark:text-gray-300">Recurring task</label>
          </div>
          {form.is_recurring && (
            <div>
              <label className="label">Recurring Type</label>
              <select className="input" value={form.recurring_type} onChange={(e) => f('recurring_type', e.target.value)}>
                <option value="">Select...</option>
                {recurringTypes.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
          )}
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
