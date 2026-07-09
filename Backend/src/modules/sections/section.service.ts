import { Types } from "mongoose";
import { CourseModel, type CourseDocument } from "../../models/Course.model";
import { LessonModel } from "../../models/Lesson.model";
import { SectionModel, type SectionDocument } from "../../models/Section.model";
import type { GraphQLContext } from "../../graphql/context";
import {
  AuthorizationError,
  ConflictError,
  NotFoundError,
  ValidationError
} from "../../shared/errors";
import { requireAuth, requireCsrf, requireRole } from "../auth/auth.guards";
import { recomputeCourseContentStats } from "../lessons/lesson-metrics.service";
import type { CreateSectionInput, UpdateSectionInput } from "./section.types";
import {
  normalizeCreateSectionInput,
  normalizeSectionId,
  normalizeUpdateSectionInput
} from "./section.validation";

function isCourseOwner(course: CourseDocument, userId: string): boolean {
  return String(course.instructor_id) === userId;
}

function canViewCourseContent(course: CourseDocument, context: GraphQLContext): boolean {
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

async function findCourseOrThrow(courseId: string | Types.ObjectId): Promise<CourseDocument> {
  const course = (await CourseModel.findById(courseId)) as CourseDocument | null;

  if (!course) {
    throw new NotFoundError("Khoa hoc khong ton tai");
  }

  return course;
}

async function findSectionOrThrow(id: string): Promise<SectionDocument> {
  const normalizedId = normalizeSectionId(id);
  const section = (await SectionModel.findById(normalizedId)) as SectionDocument | null;

  if (!section) {
    throw new NotFoundError("Section khong ton tai");
  }

  return section;
}

function assertCourseOwner(course: CourseDocument, userId: string): void {
  if (!isCourseOwner(course, userId)) {
    throw new AuthorizationError("Ban khong co quyen thao tac voi noi dung khoa hoc nay");
  }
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

export async function getSectionsByCourse(
  courseId: string,
  context: GraphQLContext
): Promise<SectionDocument[]> {
  if (!Types.ObjectId.isValid(courseId)) {
    throw new ValidationError("Course ID khong hop le", { field: "courseId" });
  }

  const course = await findCourseOrThrow(courseId);

  if (!canViewCourseContent(course, context)) {
    throw new NotFoundError("Khoa hoc khong ton tai");
  }

  return SectionModel.find({ course_id: course._id }).sort({ order: 1 });
}

export async function createSection(
  input: CreateSectionInput,
  context: GraphQLContext
): Promise<SectionDocument> {
  const user = requireAuth(context);
  requireRole(user, "instructor");
  requireCsrf(context);

  const normalizedInput = normalizeCreateSectionInput(input);
  const course = await findCourseOrThrow(normalizedInput.course_id);
  assertCourseOwner(course, user._id);

  const lastSection = await SectionModel.findOne({ course_id: course._id }).sort({ order: -1 });

  return SectionModel.create({
    ...normalizedInput,
    course_id: course._id,
    order: (lastSection?.order ?? 0) + 1
  });
}

export async function updateSection(
  id: string,
  input: UpdateSectionInput,
  context: GraphQLContext
): Promise<SectionDocument> {
  const user = requireAuth(context);
  requireRole(user, "instructor");
  requireCsrf(context);

  const section = await findSectionOrThrow(id);
  const course = await findCourseOrThrow(section.course_id);
  assertCourseOwner(course, user._id);

  const update = normalizeUpdateSectionInput(input);
  const updatedSection = (await SectionModel.findByIdAndUpdate(
    section._id,
    {
      $set: update
    },
    {
      new: true,
      runValidators: true
    }
  )) as SectionDocument | null;

  if (!updatedSection) {
    throw new NotFoundError("Section khong ton tai");
  }

  return updatedSection;
}

export async function reorderSections(
  courseId: string,
  sectionIds: string[],
  context: GraphQLContext
): Promise<SectionDocument[]> {
  const user = requireAuth(context);
  requireRole(user, "instructor");
  requireCsrf(context);

  if (!Types.ObjectId.isValid(courseId)) {
    throw new ValidationError("Course ID khong hop le", { field: "courseId" });
  }

  const normalizedSectionIds = sectionIds.map((sectionId) =>
    normalizeSectionId(sectionId, "sectionIds")
  );
  const course = await findCourseOrThrow(courseId);
  assertCourseOwner(course, user._id);

  const sections = await SectionModel.find({ course_id: course._id }).sort({ order: 1 });
  const currentIds = sections.map((section) => String(section._id));
  assertFullReorderList(currentIds, normalizedSectionIds, "sectionIds");

  const temporaryOrderOperations = normalizedSectionIds.map((sectionId, index) => ({
    updateOne: {
      filter: {
        _id: new Types.ObjectId(sectionId),
        course_id: course._id
      },
      update: {
        $set: {
          order: -(index + 1)
        }
      }
    }
  }));
  const finalOrderOperations = normalizedSectionIds.map((sectionId, index) => ({
    updateOne: {
      filter: {
        _id: new Types.ObjectId(sectionId),
        course_id: course._id
      },
      update: {
        $set: {
          order: index + 1
        }
      }
    }
  }));

  if (temporaryOrderOperations.length > 0) {
    await SectionModel.collection.bulkWrite(temporaryOrderOperations);
    await SectionModel.collection.bulkWrite(finalOrderOperations);
  }

  return SectionModel.find({ course_id: course._id }).sort({ order: 1 });
}

export async function deleteSection(
  id: string,
  context: GraphQLContext
): Promise<{ success: boolean; message: string }> {
  const user = requireAuth(context);
  requireRole(user, "instructor");
  requireCsrf(context);

  const section = await findSectionOrThrow(id);
  const course = await findCourseOrThrow(section.course_id);
  assertCourseOwner(course, user._id);

  if (course.status === "published") {
    throw new ConflictError("Khong the xoa section cua khoa hoc da publish", {
      field: "section",
      domainCode: "SECTION_DELETE_PUBLISHED_COURSE"
    });
  }

  const lessons = await LessonModel.find({ section_id: section._id }).select("_id");
  const lessonIds = lessons.map((lesson) => lesson._id);
  const progressCount = lessonIds.length
    ? await LessonModel.db.collection("lesson_progress").countDocuments({
        lesson_id: {
          $in: lessonIds
        }
      })
    : 0;

  if (progressCount > 0) {
    throw new ConflictError("Khong the xoa section da co learner progress", {
      field: "section",
      domainCode: "SECTION_HAS_PROGRESS"
    });
  }

  await LessonModel.deleteMany({ section_id: section._id });
  await SectionModel.deleteOne({ _id: section._id });

  const remainingSections = await SectionModel.find({ course_id: course._id }).sort({ order: 1 });
  const compactOrderOperations = remainingSections.map((remainingSection, index) => ({
    updateOne: {
      filter: {
        _id: remainingSection._id
      },
      update: {
        $set: {
          order: index + 1
        }
      }
    }
  }));

  if (compactOrderOperations.length > 0) {
    await SectionModel.collection.bulkWrite(compactOrderOperations);
  }

  await recomputeCourseContentStats(course._id);

  return {
    success: true,
    message: "Section da duoc xoa"
  };
}
