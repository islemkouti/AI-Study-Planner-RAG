export type ActivityNotification = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  readAt: string | null;
};

const EVENT_NAME = "student-notifications-updated";
const storageKey = (userId: number) => `student-activity-notifications-${userId}`;

export function readActivityNotifications(userId: number): ActivityNotification[] {
  try {
    const value = localStorage.getItem(storageKey(userId));
    const parsed: unknown = value ? JSON.parse(value) : [];
    return Array.isArray(parsed) ? parsed as ActivityNotification[] : [];
  } catch {
    return [];
  }
}

function writeActivityNotifications(userId: number, notifications: ActivityNotification[]) {
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(notifications.slice(0, 30)));
    window.dispatchEvent(new Event(EVENT_NAME));
  } catch { /* Notifications remain optional if browser storage is unavailable. */ }
}

export function addActivityNotification(userId: number, title: string, body: string) {
  const current = readActivityNotifications(userId);
  writeActivityNotifications(userId, [{ id: crypto.randomUUID(), title, body, createdAt: new Date().toISOString(), readAt: null }, ...current]);
}

export function markActivityNotificationRead(userId: number, notificationId: string) {
  const current = readActivityNotifications(userId);
  writeActivityNotifications(userId, current.map(notification => notification.id === notificationId ? { ...notification, readAt: notification.readAt ?? new Date().toISOString() } : notification));
}

export function markAllActivityNotificationsRead(userId: number) {
  const now = new Date().toISOString();
  writeActivityNotifications(userId, readActivityNotifications(userId).map(notification => ({ ...notification, readAt: notification.readAt ?? now })));
}

export const ACTIVITY_NOTIFICATIONS_EVENT = EVENT_NAME;
