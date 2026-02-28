'use client';
import { useEffect, useState } from 'react';
import { DesignWork } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

export default function ProfitPage() {
  const [works, setWorks] = useState<DesignWork[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterClient, setFilterClient] = useState('');

  useEffect(() => {
    fetch('/api/design-works').then((r) => r.json()).then(setWorks).finally(() => setLoading(false));
  }, []);

  const filtered = filterClient ? works.filter((w) => w.client_name === filterClient) : works;

  const totalEarnings = filtered.reduce((sum, w) => sum + (Number(w.rate) || 0), 0);
  const totalCost = filtered.reduce((sum, w) => sum + (Number(w.cost) || 0), 0);
  const totalProfit = totalEarnings - totalCost;

  const clients = Array.from(new Set(works.map((w) => w.client_name).filter(Boolean)));

  const monthly: Record<string, { earnings: number; cost: number; profit: number }> = {};
  filtered.forEach((w) => {
    if (!w.delivery_date) return;
    try {
      const month = format(new Date(w.delivery_date), 'MMM yyyy');
      if (!monthly[month]) monthly[month] = { earnings: 0, cost: 0, profit: 0 };
      monthly[month].earnings += Number(w.rate) || 0;
      monthly[month].cost += Number(w.cost) || 0;
      monthly[month].profit += (Number(w.rate) || 0) - (Number(w.cost) || 0);
    } catch {}
  });

  const monthlyData = Object.entries(monthly).map(([month, data]) => ({ month, ...data }));

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Profit Tracking</h1>
        <select className="input w-48" value={filterClient} onChange={(e) => setFilterClient(e.target.value)}>
          <option value="">All Clients</option>
          {clients.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-500 rounded-2xl p-5 text-white shadow-lg">
          <div className="text-sm opacity-90">Total Earnings</div>
          <div className="text-2xl font-bold mt-1">{formatCurrency(totalEarnings)}</div>
        </div>
        <div className="bg-red-500 rounded-2xl p-5 text-white shadow-lg">
          <div className="text-sm opacity-90">Total Cost</div>
          <div className="text-2xl font-bold mt-1">{formatCurrency(totalCost)}</div>
        </div>
        <div className="bg-green-500 rounded-2xl p-5 text-white shadow-lg">
          <div className="text-sm opacity-90">Total Profit</div>
          <div className="text-2xl font-bold mt-1">{formatCurrency(totalProfit)}</div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Monthly Profit</h2>
        {monthlyData.length === 0 ? (
          <p className="text-gray-400 text-sm">No data yet</p>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => formatCurrency(Number(v))} />
              <Bar dataKey="earnings" fill="#6366f1" name="Earnings" radius={[4,4,0,0]} />
              <Bar dataKey="profit" fill="#22c55e" name="Profit" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              {['Month', 'Earnings', 'Cost', 'Profit'].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y dark:divide-gray-700">
            {monthlyData.length === 0 ? (
              <tr><td colSpan={4} className="text-center p-4 text-gray-400">No data</td></tr>
            ) : monthlyData.map((row) => (
              <tr key={row.month} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{row.month}</td>
                <td className="px-4 py-3 text-gray-900 dark:text-white">{formatCurrency(row.earnings)}</td>
                <td className="px-4 py-3 text-gray-900 dark:text-white">{formatCurrency(row.cost)}</td>
                <td className="px-4 py-3 font-medium text-green-600 dark:text-green-400">{formatCurrency(row.profit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
