'use client';
import { useEffect, useState } from 'react';
import { PersonalTask } from '@/types';
import TaskForm from '@/components/TaskForm';
import { formatDate, getNextRecurringDate } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function PersonalTasksPage() {
  const [tasks, setTasks] = useState<PersonalTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editTask, setEditTask] = useState<PersonalTask | undefined>();
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const load = async () => {
    setLoading(true);
    const res = await fetch('/api/personal-tasks');
    const data = await res.json();
    setTasks(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this task?')) return;
    const res = await fetch(`/api/personal-tasks/${id}`, { method: 'DELETE' });
    if (res.ok) { toast.success('Deleted'); load(); }
    else toast.error('Failed to delete');
  };

  const handleMarkDone = async (task: PersonalTask) => {
    const res = await fetch(`/api/personal-tasks/${task.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...task, status: 'Done' }),
    });
    if (res.ok) {
      toast.success('Marked as done!');
      if (task.is_recurring && task.recurring_type) {
        const nextDate = getNextRecurringDate(task.date, task.recurring_type);
        await fetch('/api/personal-tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...task, date: nextDate, status: 'Pending' }),
        });
      }
      load();
    }
  };

  const filtered = tasks.filter((t) => {
    if (filterType && t.type !== filterType) return false;
    if (filterStatus && t.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Personal Tasks</h1>
        <button onClick={() => { setEditTask(undefined); setShowForm(true); }}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm">
          + Add Task
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm flex gap-3">
        <select className="input" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="">All Types</option>
          {['Grocery', 'Function', 'Personal', 'System', 'Other'].map((t) => <option key={t}>{t}</option>)}
        </select>
        <select className="input" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          <option>Pending</option>
          <option>Done</option>
        </select>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center p-8 text-gray-400">No tasks found</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                {['Title', 'Type', 'Date', 'Status', 'Recurring', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-gray-700">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{t.title}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{t.type}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatDate(t.date)}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${t.status === 'Done' ? 'bg-green-500 text-white' : 'bg-yellow-400 text-white'}`}>{t.status}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                    {t.is_recurring ? <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs px-2 py-0.5 rounded-full">{t.recurring_type}</span> : '-'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {t.status !== 'Done' && <button onClick={() => handleMarkDone(t)} className="text-green-600 hover:underline text-xs">Done</button>}
                      <button onClick={() => { setEditTask(t); setShowForm(true); }} className="text-indigo-600 hover:underline text-xs">Edit</button>
                      <button onClick={() => handleDelete(t.id)} className="text-red-500 hover:underline text-xs">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showForm && <TaskForm task={editTask} onClose={() => setShowForm(false)} onSave={load} />}
    </div>
  );
}
