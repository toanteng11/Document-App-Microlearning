import { Types } from "mongoose";
import {
  NotificationModel,
  type NotificationDocument
} from "../../models/Notification.model";
import type { GraphQLContext } from "../../graphql/context";
import { AuthorizationError, NotFoundError } from "../../shared/errors";
import { requireAuth, requireCsrf } from "../auth/auth.guards";
import type {
  NotificationEvent,
  NotificationListResult,
  NotificationPaginationInput,
  NotificationService
} from "./notification.types";
import {
  normalizeNotificationBody,
  normalizeNotificationObjectId,
  normalizeNotificationPagination,
  normalizeNotificationRefType,
  normalizeNotificationTitle,
  normalizeNotificationType
} from "./notification.validation";

type NormalizedPagination = ReturnType<typeof normalizeNotificationPagination>;

const NOTIFICATION_RETENTION_DAYS = 90;

function toPaginationInfo(total: number, pagination: NormalizedPagination) {
  const totalPages = Math.ceil(total / pagination.limit);

  return {
    total,
    page: pagination.page,
    limit: pagination.limit,
    totalPages,
    hasNextPage: pagination.page < totalPages,
    hasPrevPage: pagination.page > 1
  };
}

function addRetentionWindow(now: Date): Date {
  return new Date(now.getTime() + NOTIFICATION_RETENTION_DAYS * 24 * 60 * 60 * 1000);
}

function toObjectId(value: string | Types.ObjectId, field: string): Types.ObjectId {
  if (value instanceof Types.ObjectId) {
    return value;
  }

  return new Types.ObjectId(normalizeNotificationObjectId(value, field));
}

export async function createNotification(event: NotificationEvent): Promise<NotificationDocument> {
  const now = new Date();
  const refType = normalizeNotificationRefType(event.refType ?? null);
  const refId = event.refId ? toObjectId(event.refId, "refId") : null;

  const notification = (await NotificationModel.create({
    user_id: toObjectId(event.userId, "userId"),
    type: normalizeNotificationType(event.type),
    title: normalizeNotificationTitle(event.title),
    body: normalizeNotificationBody(event.body ?? ""),
    ref_id: refId,
    ref_type: refType,
    is_read: false,
    read_at: null,
    expires_at: addRetentionWindow(now),
    created_at: now
  })) as NotificationDocument;

  return notification;
}

export async function createManyNotifications(events: NotificationEvent[]): Promise<void> {
  if (events.length === 0) {
    return;
  }

  await Promise.all(events.map((event) => createNotification(event)));
}

export async function getMyNotifications(
  paginationInput: NotificationPaginationInput | null | undefined,
  context: GraphQLContext
): Promise<NotificationListResult<NotificationDocument>> {
  const user = requireAuth(context);
  const pagination = normalizeNotificationPagination(paginationInput);
  const query = {
    user_id: new Types.ObjectId(user._id)
  };
  const [notifications, total] = await Promise.all([
    NotificationModel.find(query)
      .sort({ created_at: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    NotificationModel.countDocuments(query)
  ]);

  return {
    notifications: notifications as NotificationDocument[],
    pagination: toPaginationInfo(total, pagination)
  };
}

export async function getUnreadNotificationCount(context: GraphQLContext): Promise<number> {
  const user = requireAuth(context);

  return NotificationModel.countDocuments({
    user_id: new Types.ObjectId(user._id),
    is_read: false
  });
}

export async function markNotificationRead(
  id: string,
  context: GraphQLContext
): Promise<NotificationDocument> {
  const user = requireAuth(context);
  requireCsrf(context);

  const notificationId = normalizeNotificationObjectId(id, "id");
  const notification = (await NotificationModel.findById(
    notificationId
  )) as NotificationDocument | null;

  if (!notification) {
    throw new NotFoundError("Notification khong ton tai");
  }

  if (String(notification.user_id) !== user._id) {
    throw new AuthorizationError("Ban khong co quyen truy cap notification nay");
  }

  if (!notification.is_read) {
    notification.is_read = true;
    notification.read_at = context.now;
    await notification.save();
  }

  return notification;
}

export async function markAllNotificationsRead(context: GraphQLContext) {
  const user = requireAuth(context);
  requireCsrf(context);

  await NotificationModel.updateMany(
    {
      user_id: new Types.ObjectId(user._id),
      is_read: false
    },
    {
      $set: {
        is_read: true,
        read_at: context.now
      }
    }
  );

  return {
    success: true,
    message: "Tat ca notification da duoc danh dau da doc"
  };
}

class MongoNotificationService implements NotificationService {
  async create(event: NotificationEvent): Promise<void> {
    await createNotification(event);
  }

  async createMany(events: NotificationEvent[]): Promise<void> {
    await createManyNotifications(events);
  }
}

export const notificationService: NotificationService = new MongoNotificationService();

