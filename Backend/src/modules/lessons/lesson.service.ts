import { Types } from "mongoose";
import { CourseModel, type CourseDocument } from "../../models/Course.model";
import { LessonModel, type LessonDocument } from "../../models/Lesson.model";
import { SectionModel, type SectionDocument } from "../../models/Section.model";
import type { GraphQLContext } from "../../graphql/context";
import {
  AuthorizationError,
  ConflictError,
  NotFoundError,
  ValidationError
} from "../../shared/errors";
import { requireAuth, requireCsrf, requireRole } from "../auth/auth.guards";
import { findActiveOrCompletedEnrollment } from "../enrollments/enrollment.service";
import type { CreateLessonInput, LessonContent, UpdateLessonInput } from "./lesson.types";
import {
  normalizeCreateLessonInput,
  normalizeLessonId,
  normalizeUpdateLessonInput
} from "./lesson.validation";
import { recomputeCourseContentStats } from "./lesson-metrics.service";
import { linkUploadAssetByUrl } from "../upload/upload.service";

function isCourseOwner(course: CourseDocument, userId: string): boolean {
  return String(course.instructor_id) === userId;
}

function assertCourseOwner(course: CourseDocument, userId: string): void {
  if (!isCourseOwner(course, userId)) {
    throw new AuthorizationError("Ban khong co quyen thao tac voi lesson nay");
  }
}

function canViewCourseMetadata(course: CourseDocument, context: GraphQLContext): boolean {
  if (course.status === "published") {
    return true;
  }

  const currentUser = context.user;

  return Boolean(
    currentUser &&
    currentUser.is_active &&
    (isCourseOwner(course, currentUser._id) || currentUser.roles.includes("admin"))
  );
}

async function canViewLessonContent(
  lesson: LessonDocument,
  course: CourseDocument,
  context: GraphQLContext
): Promise<boolean> {
  const currentUser = context.user;

  if (
    currentUser &&
    currentUser.is_active &&
    (isCourseOwner(course, currentUser._id) || currentUser.roles.includes("admin"))
  ) {
    return true;
  }

  if (course.status !== "published") {
    return false;
  }

  if (lesson.is_free_preview) {
    return true;
  }

  if (!currentUser?.is_active || !currentUser.roles.includes("learner")) {
    return false;
  }

  return Boolean(await findActiveOrCompletedEnrollment(currentUser._id, course._id));
}

async function findCourseOrThrow(courseId: string | Types.ObjectId): Promise<CourseDocument> {
  const course = (await CourseModel.findById(courseId)) as CourseDocument | null;

  if (!course) {
    throw new NotFoundError("Khoa hoc khong ton tai");
  }

  return course;
}

async function findSectionOrThrow(sectionId: string | Types.ObjectId): Promise<SectionDocument> {
  const section = (await SectionModel.findById(sectionId)) as SectionDocument | null;

  if (!section) {
    throw new NotFoundError("Section khong ton tai");
  }

  return section;
}

async function findLessonOrThrow(id: string): Promise<LessonDocument> {
  const normalizedId = normalizeLessonId(id);
  const lesson = (await LessonModel.findById(normalizedId)) as LessonDocument | null;

  if (!lesson) {
    throw new NotFoundError("Lesson khong ton tai");
  }

  return lesson;
}

function assertFullReorderList(currentIds: string[], requestedIds: string[], field: string): void {
  const requestedSet = new Set(requestedIds);

  if (requestedSet.size !== requestedIds.length) {
    throw new ValidationError("Danh sach sap xep khong duoc trung ID", { field });
  }

  if (currentIds.length !== requestedIds.length) {
    throw new ValidationError("Danh sach sap xep phai gom day du ID hien co", { field });
  }

  for (const currentId of currentIds) {
    if (!requestedSet.has(currentId)) {
      throw new ValidationError("Danh sach sap xep phai gom day du ID hien co", { field });
    }
  }
}

export async function getLessonsBySection(
  sectionId: string,
  context: GraphQLContext
): Promise<LessonDocument[]> {
  if (!Types.ObjectId.isValid(sectionId)) {
    throw new ValidationError("Section ID khong hop le", { field: "sectionId" });
  }

  const section = await findSectionOrThrow(sectionId);
  const course = await findCourseOrThrow(section.course_id);

  if (!canViewCourseMetadata(course, context)) {
    throw new NotFoundError("Section khong ton tai");
  }

  return LessonModel.find({ section_id: section._id }).sort({ order: 1 });
}

export async function getLessonById(
  id: string,
  context: GraphQLContext
): Promise<LessonDocument | null> {
  const lesson = await findLessonOrThrow(id);
  const course = await findCourseOrThrow(lesson.course_id);

  if (!(await canViewLessonContent(lesson, course, context))) {
    throw new NotFoundError("Lesson khong ton tai");
  }

  return lesson;
}

export async function getFreePreviewLesson(
  lessonId: string,
  context: GraphQLContext
): Promise<LessonDocument | null> {
  const lesson = await findLessonOrThrow(lessonId);
  const course = await findCourseOrThrow(lesson.course_id);

  if (course.status !== "published" || !lesson.is_free_preview) {
    throw new NotFoundError("Lesson preview khong ton tai");
  }

  if (!canViewCourseMetadata(course, context)) {
    throw new NotFoundError("Lesson preview khong ton tai");
  }

  return lesson;
}

export async function createLesson(
  input: CreateLessonInput,
  context: GraphQLContext
): Promise<LessonDocument> {
  const user = requireAuth(context);
  requireRole(user, "instructor");
  requireCsrf(context);

  const normalizedInput = normalizeCreateLessonInput(input);
  const section = await findSectionOrThrow(normalizedInput.section_id);
  const course = await findCourseOrThrow(section.course_id);
  assertCourseOwner(course, user._id);

  const [lastLesson, courseLessonCount] = await Promise.all([
    LessonModel.findOne({ section_id: section._id }).sort({ order: -1 }),
    LessonModel.countDocuments({ course_id: course._id })
  ]);
  const isFreePreview =
    normalizedInput.is_free_preview !== undefined
      ? normalizedInput.is_free_preview
      : courseLessonCount === 0;
  const lesson = (await LessonModel.create({
    ...normalizedInput,
    section_id: section._id,
    course_id: course._id,
    is_free_preview: isFreePreview,
    duration_min: normalizedInput.duration_min ?? null,
    order: (lastLesson?.order ?? 0) + 1
  })) as LessonDocument;

  await recomputeCourseContentStats(course._id);
  await linkLessonUploadAssets(lesson);

  return lesson;
}

export async function updateLesson(
  id: string,
  input: UpdateLessonInput,
  context: GraphQLContext
): Promise<LessonDocument> {
  const user = requireAuth(context);
  requireRole(user, "instructor");
  requireCsrf(context);

  const lesson = await findLessonOrThrow(id);
  const course = await findCourseOrThrow(lesson.course_id);
  assertCourseOwner(course, user._id);

  const update = normalizeUpdateLessonInput(input, lesson.type);
  const updatedLesson = (await LessonModel.findByIdAndUpdate(
    lesson._id,
    {
      $set: update
    },
    {
      new: true,
      runValidators: true
    }
  )) as LessonDocument | null;

  if (!updatedLesson) {
    throw new NotFoundError("Lesson khong ton tai");
  }

  if (update.duration_min !== undefined || update.content !== undefined) {
    await recomputeCourseContentStats(course._id);
  }

  if (update.content !== undefined) {
    await linkLessonUploadAssets(updatedLesson);
  }

  return updatedLesson;
}

async function linkLessonUploadAssets(lesson: LessonDocument): Promise<void> {
  const content = lesson.content as LessonContent;

  if (!content || !("video_url" in content)) {
    return;
  }

  await Promise.all([
    linkUploadAssetByUrl({
      publicUrl: content.video_url,
      usageType: "lesson_video",
      targetType: "lesson",
      targetId: String(lesson._id)
    }),
    linkUploadAssetByUrl({
      publicUrl: content.thumbnail_url,
      usageType: "lesson_thumbnail",
      targetType: "lesson",
      targetId: String(lesson._id)
    })
  ]);
}

export async function reorderLessons(
  sectionId: string,
  lessonIds: string[],
  context: GraphQLContext
): Promise<LessonDocument[]> {
  const user = requireAuth(context);
  requireRole(user, "instructor");
  requireCsrf(context);

  if (!Types.ObjectId.isValid(sectionId)) {
    throw new ValidationError("Section ID khong hop le", { field: "sectionId" });
  }

  const normalizedLessonIds = lessonIds.map((lessonId) => normalizeLessonId(lessonId, "lessonIds"));
  const section = await findSectionOrThrow(sectionId);
  const course = await findCourseOrThrow(section.course_id);
  assertCourseOwner(course, user._id);

  const lessons = await LessonModel.find({ section_id: section._id }).sort({ order: 1 });
  const currentIds = lessons.map((lesson) => String(lesson._id));
  assertFullReorderList(currentIds, normalizedLessonIds, "lessonIds");

  const temporaryOrderOperations = normalizedLessonIds.map((lessonId, index) => ({
    updateOne: {
      filter: {
        _id: new Types.ObjectId(lessonId),
        section_id: section._id
      },
      update: {
        $set: {
          order: -(index + 1)
        }
      }
    }
  }));
  const finalOrderOperations = normalizedLessonIds.map((lessonId, index) => ({
    updateOne: {
      filter: {
        _id: new Types.ObjectId(lessonId),
        section_id: section._id
      },
      update: {
        $set: {
          order: index + 1
        }
      }
    }
  }));

  if (temporaryOrderOperations.length > 0) {
    await LessonModel.collection.bulkWrite(temporaryOrderOperations);
    await LessonModel.collection.bulkWrite(finalOrderOperations);
  }

  return LessonModel.find({ section_id: section._id }).sort({ order: 1 });
}

export async function deleteLesson(
  id: string,
  context: GraphQLContext
): Promise<{ success: boolean; message: string }> {
  const user = requireAuth(context);
  requireRole(user, "instructor");
  requireCsrf(context);

  const lesson = await findLessonOrThrow(id);
  const course = await findCourseOrThrow(lesson.course_id);
  assertCourseOwner(course, user._id);

  if (course.status === "published") {
    throw new ConflictError("Khong the xoa lesson cua khoa hoc da publish", {
      field: "lesson",
      domainCode: "LESSON_DELETE_PUBLISHED_COURSE"
    });
  }

  const progressCount = await LessonModel.db.collection("lesson_progress").countDocuments({
    lesson_id: lesson._id
  });

  if (progressCount > 0) {
    throw new ConflictError("Khong the xoa lesson da co learner progress", {
      field: "lesson",
      domainCode: "LESSON_HAS_PROGRESS"
    });
  }

  const sectionId = lesson.section_id;
  await LessonModel.deleteOne({ _id: lesson._id });

  const remainingLessons = await LessonModel.find({ section_id: sectionId }).sort({ order: 1 });
  const compactOrderOperations = remainingLessons.map((remainingLesson, index) => ({
    updateOne: {
      filter: {
        _id: remainingLesson._id
      },
      update: {
        $set: {
          order: index + 1
        }
      }
    }
  }));

  if (compactOrderOperations.length > 0) {
    await LessonModel.collection.bulkWrite(compactOrderOperations);
  }
  await recomputeCourseContentStats(course._id);

  return {
    success: true,
    message: "Lesson da duoc xoa"
  };
}

export async function resolveLessonContent(
  lesson: LessonDocument,
  context: GraphQLContext
): Promise<LessonContent | null> {
  const course = await findCourseOrThrow(lesson.course_id);

  if (!(await canViewLessonContent(lesson, course, context))) {
    return null;
  }

  return lesson.content as LessonContent;
}
