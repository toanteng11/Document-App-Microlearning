import {
  Schema,
  model,
  models,
  type HydratedDocument,
  type InferSchemaType,
  type Model
} from "mongoose";

export const uploadUsageTypes = [
  "avatar",
  "course_thumbnail",
  "lesson_thumbnail",
  "lesson_video"
] as const;
export type UploadUsageType = (typeof uploadUsageTypes)[number];

export const uploadProviders = ["local", "cloudinary"] as const;
export type UploadProvider = (typeof uploadProviders)[number];

export const uploadStatuses = ["uploaded", "linked", "orphaned", "deleted", "rejected"] as const;
export type UploadStatus = (typeof uploadStatuses)[number];

export const uploadLinkedTargetTypes = ["user", "course", "lesson"] as const;
export type UploadLinkedTargetType = (typeof uploadLinkedTargetTypes)[number];

const uploadAssetSchema = new Schema(
  {
    owner_id: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User"
    },
    usage_type: {
      type: String,
      required: true,
      enum: uploadUsageTypes
    },
    provider: {
      type: String,
      required: true,
      enum: uploadProviders
    },
    storage_key: {
      type: String,
      required: true,
      trim: true
    },
    public_url: {
      type: String,
      required: true,
      trim: true
    },
    original_name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255
    },
    mime_type: {
      type: String,
      required: true,
      trim: true
    },
    extension: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },
    size_bytes: {
      type: Number,
      required: true,
      min: 0
    },
    checksum_sha256: {
      type: String,
      required: true,
      trim: true
    },
    status: {
      type: String,
      required: true,
      enum: uploadStatuses,
      default: "uploaded"
    },
    linked_to_type: {
      type: String,
      enum: uploadLinkedTargetTypes,
      default: null
    },
    linked_to_id: {
      type: String,
      default: null
    },
    rejection_reason: {
      type: String,
      default: null
    },
    linked_at: {
      type: Date,
      default: null
    },
    deleted_at: {
      type: Date,
      default: null
    }
  },
  {
    collection: "upload_assets",
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at"
    }
  }
);

uploadAssetSchema.index({ storage_key: 1 }, { unique: true });
uploadAssetSchema.index({ owner_id: 1, created_at: -1 });
uploadAssetSchema.index({ usage_type: 1, status: 1, created_at: -1 });
uploadAssetSchema.index({ linked_to_type: 1, linked_to_id: 1 });
uploadAssetSchema.index({ status: 1, created_at: 1 });
uploadAssetSchema.index({ checksum_sha256: 1 });

export type UploadAssetModelFields = InferSchemaType<typeof uploadAssetSchema>;
export type UploadAssetDocument = HydratedDocument<UploadAssetModelFields>;

export const UploadAssetModel: Model<UploadAssetModelFields> =
  (models.UploadAsset as Model<UploadAssetModelFields> | undefined) ??
  model<UploadAssetModelFields>("UploadAsset", uploadAssetSchema);
