import {
  Schema,
  model,
  models,
  type HydratedDocument,
  type InferSchemaType,
  type Model
} from "mongoose";

export const userRoles = ["admin", "instructor", "learner"] as const;
export type UserRole = (typeof userRoles)[number];

const userSchema = new Schema(
  {
    full_name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    password_hash: {
      type: String,
      required: true,
      select: false
    },
    avatar_url: {
      type: String,
      default: null
    },
    roles: {
      type: [String],
      enum: userRoles,
      required: true,
      default: ["learner"]
    },
    bio: {
      type: String,
      maxlength: 500,
      default: null
    },
    is_active: {
      type: Boolean,
      required: true,
      default: true
    }
  },
  {
    collection: "users",
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at"
    }
  }
);

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ roles: 1 });
userSchema.index({ is_active: 1 });
userSchema.index({ created_at: -1 });

export type UserModelFields = InferSchemaType<typeof userSchema>;
export type UserDocument = HydratedDocument<UserModelFields>;

export const UserModel: Model<UserModelFields> =
  (models.User as Model<UserModelFields> | undefined) ?? model<UserModelFields>("User", userSchema);
