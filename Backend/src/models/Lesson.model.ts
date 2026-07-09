import {
  Schema,
  model,
  models,
  type HydratedDocument,
  type InferSchemaType,
  type Model
} from "mongoose";
import { LESSON_TYPES } from "../modules/lessons/lesson.constants";

const lessonSchema = new Schema(
  {
    section_id: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Section"
    },
    course_id: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Course"
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 150
    },
    type: {
      type: String,
      required: true,
      enum: LESSON_TYPES
    },
    order: {
      type: Number,
      required: true,
      min: 1
    },
    is_free_preview: {
      type: Boolean,
      required: true,
      default: false
    },
    duration_min: {
      type: Number,
      default: null,
      min: 0
    },
    content: {
      type: Schema.Types.Mixed,
      required: true
    }
  },
  {
    collection: "lessons",
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at"
    }
  }
);

lessonSchema.index({ section_id: 1, order: 1 }, { unique: true });
lessonSchema.index({ course_id: 1 });
lessonSchema.index({ section_id: 1 });

export type LessonModelFields = InferSchemaType<typeof lessonSchema>;
export type LessonDocument = HydratedDocument<LessonModelFields>;

export const LessonModel: Model<LessonModelFields> =
  (models.Lesson as Model<LessonModelFields> | undefined) ??
  model<LessonModelFields>("Lesson", lessonSchema);
