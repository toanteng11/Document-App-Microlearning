import { randomUUID } from "node:crypto";
import { env } from "../../config/env";
import {
  ConflictError,
  NotFoundError,
  PaymentSessionExpiredError,
  ValidationError
} from "../../shared/errors";

export type PaymentSessionStatus = "pending" | "paid" | "expired" | "cancelled";

export type CourseSummary = {
  _id: string;
  title: string;
  price: number;
  currency: string;
};

export type EnrollmentSummary = {
  _id: string;
  course_id: string;
  learner_id: string;
  status: "active";
  progress_percent: number;
};

export type PaymentSessionRecord = {
  _id: string;
  course_id: string;
  learner_id: string;
  amount: number;
  currency: string;
  status: PaymentSessionStatus;
  expires_at: Date;
  paid_at: Date | null;
  created_at: Date;
  updated_at: Date;
  course: CourseSummary;
  enrollment: EnrollmentSummary | null;
};

export type PaymentResult = {
  session: PaymentSessionRecord;
  enrollment: EnrollmentSummary;
};

const demoPaidCourses = new Map<string, CourseSummary>([
  [
    "course_demo_paid_001",
    {
      _id: "course_demo_paid_001",
      title: "React Microlearning Basic",
      price: 299000,
      currency: "VND"
    }
  ]
]);

const sessions = new Map<string, PaymentSessionRecord>();

function resolveDemoPaidCourse(courseId: string): CourseSummary {
  const demoCourse = demoPaidCourses.get(courseId);

  if (demoCourse) {
    return demoCourse;
  }

  if (courseId.toLowerCase().includes("free")) {
    throw new ValidationError("Payment session can only be created for paid courses");
  }

  return {
    _id: courseId,
    title: "Paid course checkout demo",
    price: 299000,
    currency: "VND"
  };
}

function resolveLearnerId(learnerId?: string | null): string {
  return learnerId ?? "learner_dev_001";
}

function markExpiredIfNeeded(session: PaymentSessionRecord, now: Date): PaymentSessionRecord {
  if (session.status === "pending" && session.expires_at.getTime() <= now.getTime()) {
    session.status = "expired";
    session.updated_at = now;
  }

  return session;
}

function findReusablePendingSession(
  learnerId: string,
  courseId: string,
  now: Date
): PaymentSessionRecord | null {
  for (const session of sessions.values()) {
    markExpiredIfNeeded(session, now);

    if (
      session.learner_id === learnerId &&
      session.course_id === courseId &&
      session.status === "pending"
    ) {
      return session;
    }
  }

  return null;
}

export function createPaymentSession(input: {
  courseId: string;
  learnerId?: string | null;
  now?: Date;
}): PaymentSessionRecord {
  if (!env.PAYMENT_MOCK_CHECKOUT_ENABLED) {
    throw new ConflictError("Mock checkout is disabled");
  }

  const now = input.now ?? new Date();
  const learnerId = resolveLearnerId(input.learnerId);
  const course = resolveDemoPaidCourse(input.courseId);
  const reusableSession = findReusablePendingSession(learnerId, course._id, now);

  if (reusableSession) {
    return reusableSession;
  }

  const session: PaymentSessionRecord = {
    _id: `ps_${randomUUID()}`,
    course_id: course._id,
    learner_id: learnerId,
    amount: course.price,
    currency: course.currency,
    status: "pending",
    expires_at: new Date(now.getTime() + env.PAYMENT_SESSION_TTL_MINUTES * 60 * 1000),
    paid_at: null,
    created_at: now,
    updated_at: now,
    course,
    enrollment: null
  };

  sessions.set(session._id, session);

  return session;
}

export function getPaymentSession(input: {
  id: string;
  now?: Date;
}): PaymentSessionRecord | null {
  const session = sessions.get(input.id);

  if (!session) {
    return null;
  }

  return markExpiredIfNeeded(session, input.now ?? new Date());
}

export function confirmPaymentSession(input: {
  id: string;
  learnerId?: string | null;
  now?: Date;
}): PaymentResult {
  const now = input.now ?? new Date();
  const session = sessions.get(input.id);

  if (!session) {
    throw new NotFoundError("Payment session was not found");
  }

  markExpiredIfNeeded(session, now);

  if (session.status === "expired") {
    throw new PaymentSessionExpiredError(
      "Payment session has expired. Please create a new checkout session."
    );
  }

  if (session.status === "cancelled") {
    throw new ConflictError("Payment session was cancelled");
  }

  if (session.status === "paid" && session.enrollment) {
    return {
      session,
      enrollment: session.enrollment
    };
  }

  const learnerId = resolveLearnerId(input.learnerId);
  const enrollment: EnrollmentSummary = {
    _id: `enr_${session._id.replace(/^ps_/, "")}`,
    course_id: session.course_id,
    learner_id: learnerId,
    status: "active",
    progress_percent: 0
  };

  session.status = "paid";
  session.paid_at = now;
  session.updated_at = now;
  session.enrollment = enrollment;

  return {
    session,
    enrollment
  };
}

export function resetPaymentSessionStore(): void {
  sessions.clear();
}
