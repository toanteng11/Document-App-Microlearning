import {
  Schema,
  model,
  models,
  type HydratedDocument,
  type InferSchemaType,
  type Model
} from "mongoose";

export const ENROLLMENT_STATUSES = ["active", "completed", "cancelled"] as const;
export type EnrollmentStatus = (typeof ENROLLMENT_STATUSES)[number];

const enrollmentSchema = new Schema(
  {
    learner_id: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User"
    },
    course_id: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Course"
    },
    status: {
      type: String,
      required: true,
      enum: ENROLLMENT_STATUSES,
      default: "active"
    },
    progress_percent: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      max: 100
    },
    completed_at: {
      type: Date,
      default: null
    },
    enrolled_at: {
      type: Date,
      required: true,
      default: Date.now
    },
    last_accessed_at: {
      type: Date,
      default: null
    }
  },
  {
    collection: "enrollments",
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at"
    }
  }
);

enrollmentSchema.index({ learner_id: 1, course_id: 1 }, { unique: true });
enrollmentSchema.index({ learner_id: 1, status: 1 });
enrollmentSchema.index({ course_id: 1, status: 1 });
enrollmentSchema.index({ learner_id: 1, last_accessed_at: -1 });

export type EnrollmentModelFields = InferSchemaType<typeof enrollmentSchema>;
export type EnrollmentDocument = HydratedDocument<EnrollmentModelFields>;

export const EnrollmentModel: Model<EnrollmentModelFields> =
  (models.Enrollment as Model<EnrollmentModelFields> | undefined) ??
  model<EnrollmentModelFields>("Enrollment", enrollmentSchema);
