'use client';
import { useEffect, useState } from 'react';
import { DesignArchive } from '@/types';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';
import { XMarkIcon } from '@heroicons/react/24/outline';

export default function ArchivePage() {
  const [archive, setArchive] = useState<DesignArchive[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', client_name: '', file_type: '', version: '', preview_image_url: '', final_file_url: '' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const res = await fetch('/api/archive');
    const data = await res.json();
    setArchive(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this archive item?')) return;
    const res = await fetch(`/api/archive/${id}`, { method: 'DELETE' });
    if (res.ok) { toast.success('Deleted'); load(); }
    else toast.error('Failed to delete');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/archive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success('Added to archive!');
        setShowForm(false);
        setForm({ title: '', client_name: '', file_type: '', version: '', preview_image_url: '', final_file_url: '' });
        load();
      } else {
        toast.error('Failed to save');
      }
    } finally {
      setSaving(false);
    }
  };

  const f = (field: string, value: string) => setForm((p) => ({ ...p, [field]: value }));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Design Archive</h1>
        <button onClick={() => setShowForm(true)} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm">
          + Add to Archive
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" /></div>
      ) : archive.length === 0 ? (
        <div className="text-center p-8 text-gray-400 bg-white dark:bg-gray-800 rounded-2xl">No archive items yet</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {archive.map((item) => (
            <div key={item.id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden">
              {item.preview_image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.preview_image_url} alt={item.title} className="w-full h-40 object-cover" />
              ) : (
                <div className="w-full h-40 bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                  <span className="text-gray-400 text-sm">No Preview</span>
                </div>
              )}
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 dark:text-white truncate">{item.title}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm">{item.client_name}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 text-xs px-2 py-0.5 rounded-full">{item.file_type}</span>
                  <span className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs px-2 py-0.5 rounded-full">v{item.version}</span>
                </div>
                <div className="flex justify-between items-center mt-3">
                  <span className="text-xs text-gray-400">{formatDate(item.created_at)}</span>
                  <div className="flex gap-2">
                    {item.final_file_url && (
                      <a href={item.final_file_url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline text-xs">View</a>
                    )}
                    <button onClick={() => handleDelete(item.id)} className="text-red-500 hover:underline text-xs">Delete</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-lg">
            <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Add to Archive</h2>
              <button onClick={() => setShowForm(false)}><XMarkIcon className="w-6 h-6 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Title *</label><input className="input" required value={form.title} onChange={(e) => f('title', e.target.value)} /></div>
                <div><label className="label">Client *</label><input className="input" required value={form.client_name} onChange={(e) => f('client_name', e.target.value)} /></div>
                <div><label className="label">File Type</label><input className="input" value={form.file_type} onChange={(e) => f('file_type', e.target.value)} placeholder="e.g., AI, PSD, PNG" /></div>
                <div><label className="label">Version</label><input className="input" value={form.version} onChange={(e) => f('version', e.target.value)} placeholder="e.g., 1.0" /></div>
              </div>
              <div><label className="label">Preview Image URL</label><input className="input" value={form.preview_image_url} onChange={(e) => f('preview_image_url', e.target.value)} placeholder="https://..." /></div>
              <div><label className="label">Final File URL</label><input className="input" value={form.final_file_url} onChange={(e) => f('final_file_url', e.target.value)} placeholder="https://drive.google.com/..." /></div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg border dark:border-gray-600 text-gray-700 dark:text-gray-300">Cancel</button>
                <button type="submit" disabled={saving} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
