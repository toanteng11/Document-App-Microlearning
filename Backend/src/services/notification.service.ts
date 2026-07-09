export {
  createManyNotifications,
  createNotification,
  getMyNotifications,
  getUnreadNotificationCount,
  markAllNotificationsRead,
  markNotificationRead,
  notificationService
} from "../modules/notifications/notification.service";
export type {
  NotificationEvent,
  NotificationListResult,
  NotificationService
} from "../modules/notifications/notification.types";
