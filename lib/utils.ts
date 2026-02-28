import { format, isAfter, isBefore, addDays } from 'date-fns';

export function formatDate(date: string): string {
  if (!date) return '-';
  try {
    return format(new Date(date), 'dd MMM yyyy');
  } catch {
    return date;
  }
}

export function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function isOverdue(delivery_date: string, status: string): boolean {
  if (status === 'Done') return false;
  try {
    return isBefore(new Date(delivery_date), new Date());
  } catch {
    return false;
  }
}

export function isDueSoon(delivery_date: string, status: string): boolean {
  if (status === 'Done') return false;
  try {
    const due = new Date(delivery_date);
    const now = new Date();
    const sevenDaysLater = addDays(now, 7);
    return isAfter(due, now) && isBefore(due, sevenDaysLater);
  } catch {
    return false;
  }
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'Done': return 'bg-green-500 text-white';
    case 'Pending': return 'bg-yellow-400 text-white';
    case 'In Progress': return 'bg-blue-500 text-white';
    case 'Overdue': return 'bg-red-500 text-white';
    case 'Due Soon': return 'bg-orange-400 text-white';
    default: return 'bg-gray-400 text-white';
  }
}

export function getPaymentStatusColor(status: string): string {
  switch (status) {
    case 'Paid': return 'bg-green-500 text-white';
    case 'Pending': return 'bg-yellow-400 text-white';
    case 'Partial': return 'bg-orange-400 text-white';
    default: return 'bg-gray-400 text-white';
  }
}

export function generateInvoiceNumber(existing: string[]): string {
  const year = new Date().getFullYear();
  const prefix = `INV-${year}-`;
  const nums = existing
    .filter((n) => n.startsWith(prefix))
    .map((n) => parseInt(n.replace(prefix, ''), 10))
    .filter((n) => !isNaN(n));
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return `${prefix}${String(next).padStart(3, '0')}`;
}

export function getNextRecurringDate(date: string, type: string): string {
  try {
    const d = new Date(date);
    switch (type) {
      case 'Daily': d.setDate(d.getDate() + 1); break;
      case 'Weekly': d.setDate(d.getDate() + 7); break;
      case 'Monthly': d.setMonth(d.getMonth() + 1); break;
      case 'Yearly': d.setFullYear(d.getFullYear() + 1); break;
    }
    return d.toISOString().split('T')[0];
  } catch {
    return date;
  }
}
