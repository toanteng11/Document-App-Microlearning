import {
  Schema,
  model,
  models,
  type HydratedDocument,
  type InferSchemaType,
  type Model
} from "mongoose";

export const AUDIT_TARGET_TYPES = [
  "user",
  "course",
  "section",
  "lesson",
  "enrollment",
  "message",
  "support_ticket",
  "notification",
  "upload_asset",
  "system"
] as const;

export type AuditTargetType = (typeof AUDIT_TARGET_TYPES)[number];

const auditLogSchema = new Schema(
  {
    actor_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    action: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100
    },
    target_type: {
      type: String,
      required: true,
      enum: AUDIT_TARGET_TYPES
    },
    target_id: {
      type: String,
      default: null,
      trim: true
    },
    request_id: {
      type: String,
      default: null,
      trim: true
    },
    ip: {
      type: String,
      default: null,
      trim: true
    },
    user_agent: {
      type: String,
      default: null,
      trim: true
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: null
    }
  },
  {
    collection: "audit_logs",
    timestamps: {
      createdAt: "created_at",
      updatedAt: false
    }
  }
);

auditLogSchema.index({ actor_id: 1, created_at: -1 });
auditLogSchema.index({ target_type: 1, target_id: 1, created_at: -1 });
auditLogSchema.index({ action: 1, created_at: -1 });
auditLogSchema.index({ request_id: 1 });
auditLogSchema.index({ created_at: -1 });

export type AuditLogModelFields = InferSchemaType<typeof auditLogSchema>;
export type AuditLogDocument = HydratedDocument<AuditLogModelFields>;

export const AuditLogModel: Model<AuditLogModelFields> =
  (models.AuditLog as Model<AuditLogModelFields> | undefined) ??
  model<AuditLogModelFields>("AuditLog", auditLogSchema);

