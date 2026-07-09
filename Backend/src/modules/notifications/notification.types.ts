import type { Types } from "mongoose";
import type {
  NotificationRefType,
  NotificationType
} from "../../models/Notification.model";
import type { PaginationInfo, PaginationInput } from "../courses/course.types";

export type NotificationPaginationInput = PaginationInput;

export type NotificationListResult<TNotification> = {
  notifications: TNotification[];
  pagination: PaginationInfo;
};

export type NotificationEvent = {
  userId: string | Types.ObjectId;
  type: NotificationType;
  title: string;
  body?: string | null;
  refId?: string | Types.ObjectId | null;
  refType?: NotificationRefType | null;
};

export interface NotificationService {
  create(event: NotificationEvent): Promise<void>;
  createMany(events: NotificationEvent[]): Promise<void>;
}

