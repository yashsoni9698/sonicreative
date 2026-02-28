'use client';
import { useEffect, useState } from 'react';
import { DashboardStats } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Link from 'next/link';

const COLORS = ['#22c55e', '#facc15', '#f97316'];

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard/stats')
      .then((r) => r.json())
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
    </div>
  );

  if (!stats) return <div className="text-red-500">Failed to load dashboard</div>;

  const statCards = [
    { label: 'Pending Work', value: stats.pendingWork, color: 'bg-orange-400', icon: '📋' },
    { label: 'Overdue Tasks', value: stats.overdueTasks, color: 'bg-red-500', icon: '⚠️' },
    { label: 'This Month Earnings', value: formatCurrency(stats.thisMonthEarnings), color: 'bg-green-500', icon: '💰' },
    { label: 'Unpaid Amount', value: formatCurrency(stats.unpaidAmount), color: 'bg-yellow-400', icon: '💳' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className={`${card.color} rounded-2xl p-5 text-white shadow-lg`}>
            <div className="text-3xl mb-2">{card.icon}</div>
            <div className="text-2xl font-bold">{card.value}</div>
            <div className="text-sm opacity-90 mt-1">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Upcoming Work */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Upcoming Work</h2>
            {stats.upcomingWork.length === 0 ? (
              <p className="text-gray-400 text-sm">No upcoming work in the next 7 days</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 dark:text-gray-400 border-b dark:border-gray-700">
                    <th className="pb-2">Task</th>
                    <th className="pb-2">Client</th>
                    <th className="pb-2">Due Date</th>
                    <th className="pb-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y dark:divide-gray-700">
                  {stats.upcomingWork.map((w) => (
                    <tr key={w.id} className="py-2">
                      <td className="py-2 font-medium text-gray-900 dark:text-white">{w.title}</td>
                      <td className="py-2 text-gray-600 dark:text-gray-400">{w.client_name}</td>
                      <td className="py-2 text-gray-600 dark:text-gray-400">{formatDate(w.delivery_date)}</td>
                      <td className="py-2">
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-400 text-white">
                          Due Soon
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Earnings Overview */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Earnings Overview</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stats.weeklyEarnings}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Bar dataKey="earnings" fill="#6366f1" radius={[4, 4, 0, 0]} name="Earnings" />
                <Bar dataKey="profit" fill="#22c55e" radius={[4, 4, 0, 0]} name="Profit" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Quick Actions */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
            <div className="flex gap-3 flex-wrap">
              <Link href="/design-work" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition-colors">
                + Add New Work
              </Link>
              <Link href="/personal-tasks" className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 transition-colors">
                + Add Personal Task
              </Link>
              <Link href="/archive" className="px-4 py-2 bg-gray-600 text-white rounded-lg text-sm hover:bg-gray-700 transition-colors">
                View Design Archive
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Today's Tasks */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Today&apos;s Tasks</h2>
            {stats.todaysTasks.length === 0 ? (
              <p className="text-gray-400 text-sm">No tasks for today</p>
            ) : (
              <ul className="space-y-2">
                {stats.todaysTasks.map((t) => (
                  <li key={t.id} className="flex items-center gap-2 text-sm">
                    <div className="w-4 h-4 rounded border border-gray-300 dark:border-gray-600 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300">{t.title}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Payment Status */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Payment Status</h2>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={stats.paymentStatusData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} dataKey="value">
                  {stats.paymentStatusData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-2">
              {stats.paymentStatusData.map((d, i) => (
                <div key={d.name} className="flex items-center gap-1 text-xs">
                  <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i] }} />
                  <span className="text-gray-600 dark:text-gray-400">{d.name}: {d.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Overdue Tasks */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Overdue Tasks</h2>
            {stats.overdueTasks_list.length === 0 ? (
              <p className="text-gray-400 text-sm">No overdue tasks 🎉</p>
            ) : (
              <ul className="space-y-2">
                {stats.overdueTasks_list.slice(0, 5).map((w) => (
                  <li key={w.id} className="flex items-center justify-between text-sm">
                    <span className="text-gray-700 dark:text-gray-300 truncate">{w.title}</span>
                    <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full ml-2 flex-shrink-0">
                      Overdue
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
