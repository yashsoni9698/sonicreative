import { NextResponse } from 'next/server';
import { getSheetData } from '@/lib/googleSheets';
import { startOfMonth, endOfMonth, addDays, isBefore, isAfter, isWithinInterval } from 'date-fns';

export async function GET() {
  try {
    const [works, tasks] = await Promise.all([
      getSheetData('design_works'),
      getSheetData('personal_tasks'),
    ]);

    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);
    const sevenDaysLater = addDays(now, 7);

    // Pending work count
    const pendingWork = works.filter((w) => w.status === 'Pending' || w.status === 'In Progress').length;

    // Overdue tasks
    const overdueList = works.filter((w) => {
      if (w.status === 'Done') return false;
      try { return isBefore(new Date(w.delivery_date), now); } catch { return false; }
    });

    // This month earnings
    const thisMonthEarnings = works
      .filter((w) => {
        try {
          return isWithinInterval(new Date(w.delivery_date), { start: monthStart, end: monthEnd });
        } catch { return false; }
      })
      .reduce((sum, w) => sum + (Number(w.rate) || 0), 0);

    // Unpaid amount
    const unpaidAmount = works
      .filter((w) => w.payment_status === 'Pending')
      .reduce((sum, w) => sum + (Number(w.rate) || 0), 0);

    // Upcoming work (next 7 days)
    const upcomingWork = works.filter((w) => {
      if (w.status === 'Done') return false;
      try {
        const due = new Date(w.delivery_date);
        return isAfter(due, now) && isBefore(due, sevenDaysLater);
      } catch { return false; }
    });

    // Today's tasks
    const today = now.toISOString().split('T')[0];
    const todaysTasks = tasks.filter((t) => t.date === today && t.status !== 'Done');

    // Payment status data
    const paid = works.filter((w) => w.payment_status === 'Paid').length;
    const pending = works.filter((w) => w.payment_status === 'Pending').length;
    const partial = works.filter((w) => w.payment_status === 'Partial').length;

    // Weekly earnings (last 4 weeks)
    // Week offset: index 0 = 3 weeks ago, index 3 = current week
    const weeklyEarnings = Array.from({ length: 4 }, (_, i) => {
      const weeksAgo = 3 - i;
      const weekStart = new Date(now);
      weekStart.setDate(weekStart.getDate() - weeksAgo * 7);
      const weekEnd = addDays(weekStart, 7);
      const weekWorks = works.filter((w) => {
        try {
          const d = new Date(w.delivery_date);
          return isAfter(d, weekStart) && isBefore(d, weekEnd);
        } catch { return false; }
      });
      return {
        week: `W${i + 1}`,
        earnings: weekWorks.reduce((sum, w) => sum + (Number(w.rate) || 0), 0),
        profit: weekWorks.reduce((sum, w) => sum + (Number(w.profit) || 0), 0),
      };
    });

    return NextResponse.json({
      pendingWork,
      overdueTasks: overdueList.length,
      thisMonthEarnings,
      unpaidAmount,
      upcomingWork,
      todaysTasks,
      paymentStatusData: [
        { name: 'Paid', value: paid },
        { name: 'Pending', value: pending },
        { name: 'Partial', value: partial },
      ],
      weeklyEarnings,
      overdueTasksList: overdueList,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
