import {
  Schema,
  model,
  models,
  type HydratedDocument,
  type InferSchemaType,
  type Model
} from "mongoose";

export const MESSAGE_MODERATION_STATUSES = ["visible", "hidden", "flagged"] as const;
export type MessageModerationStatus = (typeof MESSAGE_MODERATION_STATUSES)[number];

const messageSchema = new Schema(
  {
    sender_id: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User"
    },
    receiver_id: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User"
    },
    course_id: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Course"
    },
    content: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 2000
    },
    is_read: {
      type: Boolean,
      required: true,
      default: false
    },
    moderation_status: {
      type: String,
      required: true,
      enum: MESSAGE_MODERATION_STATUSES,
      default: "visible"
    },
    deleted_at: {
      type: Date,
      default: null
    },
    sent_at: {
      type: Date,
      required: true,
      default: Date.now
    }
  },
  {
    collection: "messages"
  }
);

messageSchema.index({ course_id: 1, sender_id: 1, receiver_id: 1, sent_at: -1 });
messageSchema.index({ receiver_id: 1, is_read: 1, sent_at: -1 });
messageSchema.index({ course_id: 1, sent_at: -1 });

export type MessageModelFields = InferSchemaType<typeof messageSchema>;
export type MessageDocument = HydratedDocument<MessageModelFields>;

export const MessageModel: Model<MessageModelFields> =
  (models.Message as Model<MessageModelFields> | undefined) ??
  model<MessageModelFields>("Message", messageSchema);

