import {
  Schema,
  model,
  models,
  type HydratedDocument,
  type InferSchemaType,
  type Model
} from "mongoose";

export const NOTIFICATION_TYPES = [
  "enrollment",
  "message",
  "ticket_update",
  "course_complete",
  "system"
] as const;
export const NOTIFICATION_REF_TYPES = [
  "course",
  "lesson",
  "enrollment",
  "message",
  "support_ticket",
  "user",
  "system"
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];
export type NotificationRefType = (typeof NOTIFICATION_REF_TYPES)[number];

const notificationSchema = new Schema(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User"
    },
    type: {
      type: String,
      required: true,
      enum: NOTIFICATION_TYPES
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },
    body: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },
    ref_id: {
      type: Schema.Types.ObjectId,
      default: null
    },
    ref_type: {
      type: String,
      enum: NOTIFICATION_REF_TYPES,
      default: null
    },
    is_read: {
      type: Boolean,
      required: true,
      default: false
    },
    read_at: {
      type: Date,
      default: null
    },
    expires_at: {
      type: Date,
      default: null
    },
    created_at: {
      type: Date,
      required: true,
      default: Date.now
    }
  },
  {
    collection: "notifications"
  }
);

notificationSchema.index({ user_id: 1, is_read: 1, created_at: -1 });
notificationSchema.index({ user_id: 1, created_at: -1 });
notificationSchema.index({ expires_at: 1 });

export type NotificationModelFields = InferSchemaType<typeof notificationSchema>;
export type NotificationDocument = HydratedDocument<NotificationModelFields>;

export const NotificationModel: Model<NotificationModelFields> =
  (models.Notification as Model<NotificationModelFields> | undefined) ??
  model<NotificationModelFields>("Notification", notificationSchema);

