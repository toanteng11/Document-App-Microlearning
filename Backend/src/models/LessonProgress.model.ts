import {
  Schema,
  model,
  models,
  type HydratedDocument,
  type InferSchemaType,
  type Model
} from "mongoose";

const lessonProgressSchema = new Schema(
  {
    enrollment_id: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Enrollment"
    },
    learner_id: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User"
    },
    lesson_id: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Lesson"
    },
    is_completed: {
      type: Boolean,
      required: true,
      default: false
    },
    last_position_sec: {
      type: Number,
      default: null,
      min: 0
    },
    completed_at: {
      type: Date,
      default: null
    }
  },
  {
    collection: "lesson_progress",
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at"
    }
  }
);

lessonProgressSchema.index({ enrollment_id: 1, lesson_id: 1 }, { unique: true });
lessonProgressSchema.index({ learner_id: 1, lesson_id: 1 });
lessonProgressSchema.index({ enrollment_id: 1, is_completed: 1 });

export type LessonProgressModelFields = InferSchemaType<typeof lessonProgressSchema>;
export type LessonProgressDocument = HydratedDocument<LessonProgressModelFields>;

export const LessonProgressModel: Model<LessonProgressModelFields> =
  (models.LessonProgress as Model<LessonProgressModelFields> | undefined) ??
  model<LessonProgressModelFields>("LessonProgress", lessonProgressSchema);
