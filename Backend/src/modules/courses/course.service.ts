import mongoose, { Types, type FilterQuery } from "mongoose";
import {
  CourseModel,
  type CourseDocument,
  type CourseModelFields
} from "../../models/Course.model";
import { UserModel } from "../../models/User.model";
import type { GraphQLContext } from "../../graphql/context";
import {
  AuthorizationError,
  ConflictError,
  NotFoundError,
  ValidationError
} from "../../shared/errors";
import { requireAnyRole, requireAuth, requireCsrf, requireRole } from "../auth/auth.guards";
import type {
  CourseFilterInput,
  CourseListResult,
  CreateCourseInput,
  PaginationInput,
  UpdateCourseInput
} from "./course.types";
import {
  normalizeCourseFilter,
  normalizeCourseId,
  normalizeCoursePagination,
  normalizeCreateCourseInput,
  normalizeUpdateCourseInput
} from "./course.validation";
import type { CourseStatus } from "./course.constants";

type NormalizedPagination = ReturnType<typeof normalizeCoursePagination>;

function toPaginationInfo(total: number, pagination: NormalizedPagination) {
  const totalPages = Math.ceil(total / pagination.limit);

  return {
    total,
    page: pagination.page,
    limit: pagination.limit,
    totalPages,
    hasNextPage: pagination.page < totalPages,
    hasPrevPage: pagination.page > 1
  };
}

function isOwner(course: CourseDocument, userId: string): boolean {
  return String(course.instructor_id) === userId;
}

function assertCourseOwner(course: CourseDocument, userId: string): void {
  if (!isOwner(course, userId)) {
    throw new AuthorizationError("Ban khong co quyen thao tac voi khoa hoc nay");
  }
}

async function findCourseOrThrow(id: string): Promise<CourseDocument> {
  const normalizedId = normalizeCourseId(id);
  const course = (await CourseModel.findById(normalizedId)) as CourseDocument | null;

  if (!course) {
    throw new NotFoundError("Khoa hoc khong ton tai");
  }

  return course;
}

function buildPublishedCourseQuery(
  input?: CourseFilterInput | null
): FilterQuery<CourseModelFields> {
  const filter = normalizeCourseFilter(input);
  const query: FilterQuery<CourseModelFields> = {
    status: "published"
  };

  if (filter.category) {
    query.category = filter.category;
  }

  if (filter.level) {
    query.level = filter.level;
  }

  if (filter.priceType === "free") {
    query.price = 0;
  }

  if (filter.priceType === "paid") {
    query.price = { $gt: 0 };
  }

  if (filter.search) {
    query.$text = { $search: filter.search };
  }

  return query;
}

export async function getPublishedCourses(args: {
  filter?: CourseFilterInput | null;
  pagination?: PaginationInput | null;
}): Promise<CourseListResult<CourseDocument>> {
  const pagination = normalizeCoursePagination(args.pagination);
  const query = buildPublishedCourseQuery(args.filter);
  const [courses, total] = await Promise.all([
    CourseModel.find(query).sort({ created_at: -1 }).skip(pagination.skip).limit(pagination.limit),
    CourseModel.countDocuments(query)
  ]);

  return {
    courses: courses as CourseDocument[],
    pagination: toPaginationInfo(total, pagination)
  };
}

export function searchCourses(args: {
  keyword?: string | null;
  pagination?: PaginationInput | null;
}): Promise<CourseListResult<CourseDocument>> {
  return getPublishedCourses({
    filter: {
      search: args.keyword ?? null
    },
    pagination: args.pagination
  });
}

export async function getCourseById(id: string, context: GraphQLContext): Promise<CourseDocument> {
  const course = await findCourseOrThrow(id);

  if (course.status === "published") {
    return course;
  }

  const currentUser = context.user;
  const canViewPrivateCourse =
    currentUser &&
    currentUser.is_active &&
    (isOwner(course, currentUser._id) || currentUser.roles.includes("admin"));

  if (!canViewPrivateCourse) {
    throw new NotFoundError("Khoa hoc khong ton tai");
  }

  return course;
}

export async function getMyCourses(args: {
  status?: CourseStatus | null;
  pagination?: PaginationInput | null;
  context: GraphQLContext;
}): Promise<CourseListResult<CourseDocument>> {
  const user = requireAuth(args.context);
  requireRole(user, "instructor");

  const pagination = normalizeCoursePagination(args.pagination);
  const query: FilterQuery<CourseModelFields> = {
    instructor_id: new Types.ObjectId(user._id),
    ...(args.status ? { status: args.status } : {})
  };
  const [courses, total] = await Promise.all([
    CourseModel.find(query).sort({ updated_at: -1 }).skip(pagination.skip).limit(pagination.limit),
    CourseModel.countDocuments(query)
  ]);

  return {
    courses: courses as CourseDocument[],
    pagination: toPaginationInfo(total, pagination)
  };
}

export async function createCourse(
  input: CreateCourseInput,
  context: GraphQLContext
): Promise<CourseDocument> {
  const user = requireAuth(context);
  requireRole(user, "instructor");
  requireCsrf(context);

  const normalizedInput = normalizeCreateCourseInput(input);
  const course = (await CourseModel.create({
    ...normalizedInput,
    instructor_id: user._id,
    status: "draft",
    is_free_preview: true,
    total_lessons: 0,
    total_duration_min: 0,
    enrollment_count: 0
  })) as CourseDocument;

  return course;
}

export async function updateCourse(
  id: string,
  input: UpdateCourseInput,
  context: GraphQLContext
): Promise<CourseDocument> {
  const user = requireAuth(context);
  requireRole(user, "instructor");
  requireCsrf(context);

  const course = await findCourseOrThrow(id);
  assertCourseOwner(course, user._id);

  if (course.status === "archived") {
    throw new ConflictError("Khong the cap nhat khoa hoc da archive", {
      domainCode: "COURSE_ARCHIVED"
    });
  }

  const update = normalizeUpdateCourseInput(input);
  const updatedCourse = (await CourseModel.findByIdAndUpdate(
    course._id,
    {
      $set: update
    },
    {
      new: true,
      runValidators: true
    }
  )) as CourseDocument | null;

  if (!updatedCourse) {
    throw new NotFoundError("Khoa hoc khong ton tai");
  }

  return updatedCourse;
}

async function getCourseContentReadiness(courseId: Types.ObjectId): Promise<{
  sectionCount: number;
  sectionWithoutLessonCount: number;
}> {
  const db = mongoose.connection.db;

  if (!db) {
    return {
      sectionCount: 0,
      sectionWithoutLessonCount: 0
    };
  }

  const sections = await db
    .collection("sections")
    .find({ course_id: courseId }, { projection: { _id: 1 } })
    .toArray();

  if (sections.length === 0) {
    return {
      sectionCount: 0,
      sectionWithoutLessonCount: 0
    };
  }

  const sectionIds = sections.map((section) => section._id);
  const lessonCounts = await db
    .collection("lessons")
    .aggregate<{ _id: Types.ObjectId; count: number }>([
      {
        $match: {
          course_id: courseId,
          section_id: {
            $in: sectionIds
          }
        }
      },
      {
        $group: {
          _id: "$section_id",
          count: {
            $sum: 1
          }
        }
      }
    ])
    .toArray();
  const sectionIdsWithLessons = new Set(lessonCounts.map((lessonCount) => String(lessonCount._id)));

  return {
    sectionCount: sections.length,
    sectionWithoutLessonCount: sections.filter(
      (section) => !sectionIdsWithLessons.has(String(section._id))
    ).length
  };
}

export async function publishCourse(id: string, context: GraphQLContext): Promise<CourseDocument> {
  const user = requireAuth(context);
  requireRole(user, "instructor");
  requireCsrf(context);

  const course = await findCourseOrThrow(id);
  assertCourseOwner(course, user._id);

  const readiness = await getCourseContentReadiness(course._id);

  if (readiness.sectionCount === 0) {
    throw new ValidationError("Khoa hoc can co it nhat mot section truoc khi publish", {
      field: "sections",
      domainCode: "COURSE_MISSING_SECTIONS"
    });
  }

  if (readiness.sectionWithoutLessonCount > 0) {
    throw new ValidationError("Moi section can co it nhat mot lesson truoc khi publish", {
      field: "lessons",
      domainCode: "COURSE_SECTION_WITHOUT_LESSON"
    });
  }

  course.status = "published";
  await course.save();
  return course;
}

export async function archiveCourse(id: string, context: GraphQLContext): Promise<CourseDocument> {
  const user = requireAuth(context);
  requireAnyRole(user, ["instructor", "admin"]);
  requireCsrf(context);

  const course = await findCourseOrThrow(id);

  if (!user.roles.includes("admin")) {
    assertCourseOwner(course, user._id);
  }

  course.status = "archived";
  await course.save();
  return course;
}

export async function resolveCourseInstructor(parent: CourseDocument) {
  const instructor = await UserModel.findById(parent.instructor_id);

  if (!instructor) {
    throw new NotFoundError("Giang vien cua khoa hoc khong ton tai");
  }

  return instructor;
}

export function resolveCourseSections() {
  return [];
}
