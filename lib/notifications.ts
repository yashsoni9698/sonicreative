export function requestNotificationPermission() {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
}

export function fireNotification(title: string, body: string, id: string) {
  const key = `notif_${id}`;
  if (localStorage.getItem(key)) return;
  if (Notification.permission === 'granted') {
    new Notification(title, { body });
    localStorage.setItem(key, '1');
  }
}

const REMINDER_WINDOW_MS = 2 * 60 * 1000; // 2 minutes

export function checkReminders(items: Record<string, string>[], type: string) {
  const now = new Date();
  items.forEach((item) => {
    if (item.status === 'Done') return;
    if (!item.reminder_time) return;
    try {
      const [hours, minutes] = item.reminder_time.split(':').map(Number);
      const reminderDate = item.delivery_date || item.date;
      if (!reminderDate) return;
      const reminder = new Date(reminderDate);
      reminder.setHours(hours, minutes, 0, 0);
      const diffMs = Math.abs(reminder.getTime() - now.getTime());
      if (diffMs <= REMINDER_WINDOW_MS) {
        fireNotification(
          `Reminder: ${item.title}`,
          `${type} reminder for ${item.client_name || item.title}`,
          `${type}_${item.id}_${reminderDate}`
        );
      }
    } catch {}
  });
}
