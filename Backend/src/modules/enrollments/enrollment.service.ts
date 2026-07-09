import { Types, type FilterQuery } from "mongoose";
import { CourseModel, type CourseDocument } from "../../models/Course.model";
import {
  EnrollmentModel,
  type EnrollmentDocument,
  type EnrollmentModelFields
} from "../../models/Enrollment.model";
import { LessonProgressModel } from "../../models/LessonProgress.model";
import type { GraphQLContext } from "../../graphql/context";
import {
  AuthorizationError,
  ConflictError,
  NotFoundError,
  ValidationError
} from "../../shared/errors";
import { requireAuth, requireCsrf, requireRole } from "../auth/auth.guards";
import type { EnrollmentListArgs, EnrollmentListResult } from "./enrollment.types";
import {
  normalizeEnrollmentPagination,
  normalizeEnrollmentStatus,
  normalizeObjectId
} from "./enrollment.validation";

type NormalizedPagination = ReturnType<typeof normalizeEnrollmentPagination>;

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

function isCourseOwner(course: CourseDocument, userId: string): boolean {
  return String(course.instructor_id) === userId;
}

async function findPublishedCourseOrThrow(courseId: string): Promise<CourseDocument> {
  const normalizedCourseId = normalizeObjectId(courseId, "courseId");
  const course = (await CourseModel.findById(normalizedCourseId)) as CourseDocument | null;

  if (!course || course.status !== "published") {
    throw new NotFoundError("Khoa hoc khong ton tai hoac chua duoc publish");
  }

  return course;
}

async function findEnrollmentOrThrow(enrollmentId: string): Promise<EnrollmentDocument> {
  const normalizedEnrollmentId = normalizeObjectId(enrollmentId, "enrollmentId");
  const enrollment = (await EnrollmentModel.findById(
    normalizedEnrollmentId
  )) as EnrollmentDocument | null;

  if (!enrollment) {
    throw new NotFoundError("Enrollment khong ton tai");
  }

  return enrollment;
}

function assertEnrollmentOwner(enrollment: EnrollmentDocument, userId: string): void {
  if (String(enrollment.learner_id) !== userId) {
    throw new AuthorizationError("Ban khong co quyen truy cap enrollment nay");
  }
}

async function resetEnrollmentProgress(enrollment: EnrollmentDocument, now: Date) {
  await LessonProgressModel.deleteMany({ enrollment_id: enrollment._id });
  enrollment.status = "active";
  enrollment.progress_percent = 0;
  enrollment.completed_at = null;
  enrollment.enrolled_at = now;
  enrollment.last_accessed_at = now;
  await enrollment.save();
  return enrollment;
}

export async function checkEnrollment(
  courseId: string,
  context: GraphQLContext
): Promise<EnrollmentDocument | null> {
  const user = requireAuth(context);
  requireRole(user, "learner");

  const normalizedCourseId = normalizeObjectId(courseId, "courseId");
  return EnrollmentModel.findOne({
    learner_id: new Types.ObjectId(user._id),
    course_id: new Types.ObjectId(normalizedCourseId)
  }) as Promise<EnrollmentDocument | null>;
}

export async function getMyEnrollments(
  args: EnrollmentListArgs,
  context: GraphQLContext
): Promise<EnrollmentListResult<EnrollmentDocument>> {
  const user = requireAuth(context);
  requireRole(user, "learner");

  const status = normalizeEnrollmentStatus(args.status);
  const pagination = normalizeEnrollmentPagination(args.pagination);
  const query: FilterQuery<EnrollmentModelFields> = {
    learner_id: new Types.ObjectId(user._id),
    ...(status ? { status } : {})
  };
  const [enrollments, total] = await Promise.all([
    EnrollmentModel.find(query)
      .sort({ last_accessed_at: -1, enrolled_at: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    EnrollmentModel.countDocuments(query)
  ]);

  return {
    enrollments: enrollments as EnrollmentDocument[],
    pagination: toPaginationInfo(total, pagination)
  };
}

export async function getEnrollmentDetail(
  id: string,
  context: GraphQLContext
): Promise<EnrollmentDocument | null> {
  const user = requireAuth(context);
  requireRole(user, "learner");

  const enrollment = await findEnrollmentOrThrow(id);
  assertEnrollmentOwner(enrollment, user._id);
  return enrollment;
}

export async function createOrReactivateEnrollment(input: {
  learnerId: string;
  course: CourseDocument;
  now: Date;
  countFirstEnrollment: boolean;
}): Promise<EnrollmentDocument> {
  const learnerObjectId = new Types.ObjectId(input.learnerId);
  const enrollment = (await EnrollmentModel.findOne({
    learner_id: learnerObjectId,
    course_id: input.course._id
  })) as EnrollmentDocument | null;

  if (enrollment) {
    if (enrollment.status === "active" || enrollment.status === "completed") {
      throw new ConflictError("Learner da dang ky khoa hoc nay", {
        field: "courseId",
        domainCode: "ENROLLMENT_ALREADY_EXISTS"
      });
    }

    return resetEnrollmentProgress(enrollment, input.now);
  }

  const createdEnrollment = (await EnrollmentModel.create({
    learner_id: learnerObjectId,
    course_id: input.course._id,
    status: "active",
    progress_percent: 0,
    completed_at: null,
    enrolled_at: input.now,
    last_accessed_at: input.now
  })) as EnrollmentDocument;

  if (input.countFirstEnrollment) {
    await CourseModel.findByIdAndUpdate(input.course._id, {
      $inc: {
        enrollment_count: 1
      }
    });
  }

  return createdEnrollment;
}

export async function enrollCourse(
  courseId: string,
  context: GraphQLContext
): Promise<EnrollmentDocument> {
  const user = requireAuth(context);
  requireRole(user, "learner");
  requireCsrf(context);

  const course = await findPublishedCourseOrThrow(courseId);

  if (isCourseOwner(course, user._id)) {
    throw new AuthorizationError("Giang vien khong the dang ky khoa hoc cua chinh minh", {
      domainCode: "ENROLLMENT_OWNER_FORBIDDEN"
    });
  }

  if (course.price > 0) {
    throw new ValidationError("Khoa hoc tra phi can thanh toan mo phong truoc khi dang ky", {
      field: "courseId",
      domainCode: "PAID_COURSE_REQUIRES_PAYMENT"
    });
  }

  return createOrReactivateEnrollment({
    learnerId: user._id,
    course,
    now: context.now,
    countFirstEnrollment: true
  });
}

export async function cancelEnrollment(
  enrollmentId: string,
  context: GraphQLContext
): Promise<EnrollmentDocument> {
  const user = requireAuth(context);
  requireRole(user, "learner");
  requireCsrf(context);

  const enrollment = await findEnrollmentOrThrow(enrollmentId);
  assertEnrollmentOwner(enrollment, user._id);

  if (enrollment.status === "cancelled") {
    return enrollment;
  }

  enrollment.status = "cancelled";
  await enrollment.save();
  return enrollment;
}

export async function hasActiveOrCompletedEnrollment(
  learnerId: string,
  courseId: Types.ObjectId
): Promise<boolean> {
  const enrollment = await EnrollmentModel.exists({
    learner_id: new Types.ObjectId(learnerId),
    course_id: courseId,
    status: {
      $in: ["active", "completed"]
    }
  });

  return Boolean(enrollment);
}

export async function findActiveOrCompletedEnrollment(
  learnerId: string,
  courseId: Types.ObjectId
): Promise<EnrollmentDocument | null> {
  return EnrollmentModel.findOne({
    learner_id: new Types.ObjectId(learnerId),
    course_id: courseId,
    status: {
      $in: ["active", "completed"]
    }
  }) as Promise<EnrollmentDocument | null>;
}
