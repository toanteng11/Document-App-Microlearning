import type { AuthUser } from "../auth/auth.types";
import type { PaginationInfo } from "../catalog/course.types";

export type NotificationType =
  | "enrollment"
  | "message"
  | "ticket_update"
  | "course_complete"
  | "system";

export type NotificationRefType =
  | "course"
  | "lesson"
  | "enrollment"
  | "message"
  | "support_ticket"
  | "user"
  | "system"
  | string;

export type AppNotification = {
  __typename?: "Notification";
  _id: string;
  user?: AuthUser;
  type: NotificationType;
  title: string;
  body: string;
  ref_id?: string | null;
  ref_type?: NotificationRefType | null;
  is_read: boolean;
  read_at?: string | null;
  created_at: string;
};

export type NotificationListResult = {
  notifications: AppNotification[];
  pagination: PaginationInfo;
};

export const notificationTypeLabels: Record<NotificationType, string> = {
  enrollment: "Ghi danh",
  message: "Tin nhắn",
  ticket_update: "Hỗ trợ",
  course_complete: "Hoàn thành",
  system: "Hệ thống"
};
