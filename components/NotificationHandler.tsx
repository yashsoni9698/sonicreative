'use client';
import { useEffect } from 'react';
import { requestNotificationPermission, checkReminders } from '@/lib/notifications';

export default function NotificationHandler() {
  useEffect(() => {
    requestNotificationPermission();

    const check = async () => {
      try {
        const [worksRes, tasksRes] = await Promise.all([
          fetch('/api/design-works'),
          fetch('/api/personal-tasks'),
        ]);
        const works = await worksRes.json();
        const tasks = await tasksRes.json();
        checkReminders(works, 'Work');
        checkReminders(tasks, 'Task');
      } catch {}
    };

    check();
    const interval = setInterval(check, 60000);
    return () => clearInterval(interval);
  }, []);

  return null;
}
