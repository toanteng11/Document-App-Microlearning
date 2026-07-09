import { Types } from "mongoose";
import { env } from "../../config/env";
import { CourseModel, type CourseDocument } from "../../models/Course.model";
import {
  PaymentSessionModel,
  type PaymentSessionDocument
} from "../../models/PaymentSession.model";
import { EnrollmentModel, type EnrollmentDocument } from "../../models/Enrollment.model";
import type { GraphQLContext } from "../../graphql/context";
import {
  AuthorizationError,
  ConflictError,
  NotFoundError,
  PaymentSessionExpiredError,
  ValidationError
} from "../../shared/errors";
import { requireAuth, requireCsrf, requireRole } from "../auth/auth.guards";
import {
  createOrReactivateEnrollment,
  findActiveOrCompletedEnrollment,
  hasActiveOrCompletedEnrollment
} from "../enrollments/enrollment.service";
import { normalizePaymentObjectId } from "./payment-session.validation";

export type PaymentResult = {
  session: PaymentSessionDocument;
  enrollment: EnrollmentDocument;
};

function isCourseOwner(course: CourseDocument, userId: string): boolean {
  return String(course.instructor_id) === userId;
}

async function findPublishedCourseOrThrow(courseId: string): Promise<CourseDocument> {
  const normalizedCourseId = normalizePaymentObjectId(courseId, "courseId");
  const course = (await CourseModel.findById(normalizedCourseId)) as CourseDocument | null;

  if (!course || course.status !== "published") {
    throw new NotFoundError("Khoa hoc khong ton tai hoac chua duoc publish");
  }

  return course;
}

async function findOwnedPaymentSessionOrThrow(
  id: string,
  learnerId: string
): Promise<PaymentSessionDocument> {
  const normalizedId = normalizePaymentObjectId(id, "id");
  const session = (await PaymentSessionModel.findOne({
    _id: new Types.ObjectId(normalizedId),
    learner_id: new Types.ObjectId(learnerId)
  })) as PaymentSessionDocument | null;

  if (!session) {
    throw new NotFoundError("Payment session khong ton tai");
  }

  return session;
}

async function markExpiredIfNeeded(
  session: PaymentSessionDocument,
  now: Date
): Promise<PaymentSessionDocument> {
  if (session.status === "pending" && session.expires_at.getTime() <= now.getTime()) {
    session.status = "expired";
    await session.save();
  }

  return session;
}

async function expireOldPendingSessions(input: {
  learnerId: string;
  courseId: Types.ObjectId;
  now: Date;
}) {
  await PaymentSessionModel.updateMany(
    {
      learner_id: new Types.ObjectId(input.learnerId),
      course_id: input.courseId,
      status: "pending",
      expires_at: {
        $lte: input.now
      }
    },
    {
      $set: {
        status: "expired"
      }
    }
  );
}

export async function createPaymentSession(
  courseId: string,
  context: GraphQLContext
): Promise<PaymentSessionDocument> {
  const user = requireAuth(context);
  requireRole(user, "learner");
  requireCsrf(context);

  if (!env.PAYMENT_MOCK_CHECKOUT_ENABLED) {
    throw new ConflictError("Thanh toan mo phong dang bi tat", {
      domainCode: "PAYMENT_MOCK_DISABLED"
    });
  }

  const course = await findPublishedCourseOrThrow(courseId);

  if (course.price <= 0) {
    throw new ValidationError("Khoa hoc mien phi phai dung enrollCourse", {
      field: "courseId",
      domainCode: "FREE_COURSE_PAYMENT_NOT_ALLOWED"
    });
  }

  if (isCourseOwner(course, user._id)) {
    throw new AuthorizationError("Giang vien khong the thanh toan khoa hoc cua chinh minh", {
      domainCode: "PAYMENT_OWNER_FORBIDDEN"
    });
  }

  if (await hasActiveOrCompletedEnrollment(user._id, course._id)) {
    throw new ConflictError("Learner da dang ky khoa hoc nay", {
      field: "courseId",
      domainCode: "ENROLLMENT_ALREADY_EXISTS"
    });
  }

  await expireOldPendingSessions({
    learnerId: user._id,
    courseId: course._id,
    now: context.now
  });

  const reusableSession = (await PaymentSessionModel.findOne({
    learner_id: new Types.ObjectId(user._id),
    course_id: course._id,
    status: "pending",
    expires_at: {
      $gt: context.now
    }
  }).sort({ created_at: -1 })) as PaymentSessionDocument | null;

  if (reusableSession) {
    return reusableSession;
  }

  return PaymentSessionModel.create({
    learner_id: new Types.ObjectId(user._id),
    course_id: course._id,
    amount: course.price,
    currency: "VND",
    status: "pending",
    expires_at: new Date(context.now.getTime() + env.PAYMENT_SESSION_TTL_MINUTES * 60 * 1000),
    paid_at: null,
    enrollment_id: null
  }) as Promise<PaymentSessionDocument>;
}

export async function getPaymentSession(
  id: string,
  context: GraphQLContext
): Promise<PaymentSessionDocument | null> {
  const user = requireAuth(context);
  requireRole(user, "learner");

  const session = await findOwnedPaymentSessionOrThrow(id, user._id);
  return markExpiredIfNeeded(session, context.now);
}

export async function confirmPaymentSession(
  id: string,
  context: GraphQLContext
): Promise<PaymentResult> {
  const user = requireAuth(context);
  requireRole(user, "learner");
  requireCsrf(context);

  const session = await findOwnedPaymentSessionOrThrow(id, user._id);
  await markExpiredIfNeeded(session, context.now);

  if (session.status === "paid" && session.enrollment_id) {
    const enrollment =
      ((await EnrollmentModel.findById(session.enrollment_id)) as EnrollmentDocument | null) ??
      (await findActiveOrCompletedEnrollment(user._id, session.course_id));

    if (!enrollment) {
      throw new ConflictError("Payment session da paid nhung enrollment khong ton tai", {
        domainCode: "PAYMENT_ENROLLMENT_MISSING"
      });
    }

    return {
      session,
      enrollment
    };
  }

  if (session.status === "expired") {
    throw new PaymentSessionExpiredError(
      "Phien thanh toan da het han. Vui long tao phien thanh toan moi."
    );
  }

  if (session.status === "cancelled") {
    throw new ConflictError("Payment session da bi huy", {
      domainCode: "PAYMENT_SESSION_CANCELLED"
    });
  }

  if (session.expires_at.getTime() <= context.now.getTime()) {
    session.status = "expired";
    await session.save();
    throw new PaymentSessionExpiredError(
      "Phien thanh toan da het han. Vui long tao phien thanh toan moi."
    );
  }

  const course = (await CourseModel.findById(session.course_id)) as CourseDocument | null;

  if (!course || course.status !== "published") {
    throw new NotFoundError("Khoa hoc khong ton tai hoac chua duoc publish");
  }

  const enrollment = await createOrReactivateEnrollment({
    learnerId: user._id,
    course,
    now: context.now,
    countFirstEnrollment: true
  });

  session.status = "paid";
  session.paid_at = context.now;
  session.enrollment_id = enrollment._id;
  await session.save();

  return {
    session,
    enrollment
  };
}

export async function resetPaymentSessionStore(): Promise<void> {
  await PaymentSessionModel.deleteMany({});
}
