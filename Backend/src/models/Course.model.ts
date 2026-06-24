import {
  Schema,
  model,
  models,
  type HydratedDocument,
  type InferSchemaType,
  type Model
} from "mongoose";
import {
  COURSE_CATEGORIES,
  COURSE_LEVELS,
  COURSE_STATUSES
} from "../modules/courses/course.constants";

const courseSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 200
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 20
    },
    thumbnail_url: {
      type: String,
      default: null
    },
    instructor_id: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User"
    },
    price: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    },
    level: {
      type: String,
      required: true,
      enum: COURSE_LEVELS
    },
    category: {
      type: String,
      required: true,
      enum: COURSE_CATEGORIES
    },
    tags: {
      type: [String],
      default: []
    },
    status: {
      type: String,
      required: true,
      enum: COURSE_STATUSES,
      default: "draft"
    },
    is_free_preview: {
      type: Boolean,
      required: true,
      default: true
    },
    total_lessons: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    },
    total_duration_min: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    },
    enrollment_count: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    }
  },
  {
    collection: "courses",
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at"
    }
  }
);

courseSchema.index({ status: 1, category: 1, level: 1, created_at: -1 });
courseSchema.index({ instructor_id: 1, status: 1, updated_at: -1 });
courseSchema.index({ title: "text", description: "text", tags: "text" });
courseSchema.index({ status: 1, price: 1, created_at: -1 });
courseSchema.index({ created_at: -1 });

export type CourseModelFields = InferSchemaType<typeof courseSchema>;
export type CourseDocument = HydratedDocument<CourseModelFields>;

export const CourseModel: Model<CourseModelFields> =
  (models.Course as Model<CourseModelFields> | undefined) ??
  model<CourseModelFields>("Course", courseSchema);
