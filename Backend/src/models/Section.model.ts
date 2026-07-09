import {
  Schema,
  model,
  models,
  type HydratedDocument,
  type InferSchemaType,
  type Model
} from "mongoose";

const sectionSchema = new Schema(
  {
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
    description: {
      type: String,
      default: null,
      trim: true,
      maxlength: 500
    },
    order: {
      type: Number,
      required: true,
      min: 1
    }
  },
  {
    collection: "sections",
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at"
    }
  }
);

sectionSchema.index({ course_id: 1, order: 1 }, { unique: true });
sectionSchema.index({ course_id: 1 });

export type SectionModelFields = InferSchemaType<typeof sectionSchema>;
export type SectionDocument = HydratedDocument<SectionModelFields>;

export const SectionModel: Model<SectionModelFields> =
  (models.Section as Model<SectionModelFields> | undefined) ??
  model<SectionModelFields>("Section", sectionSchema);
