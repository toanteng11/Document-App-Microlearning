import { useMutation, useQuery } from "@apollo/client/react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import type { Course } from "../../catalog/course.types";
import { formatCoursePrice } from "../../catalog/courseFilters";
import { useAuth } from "../../auth/useAuth";
import type { Enrollment } from "../enrollment.types";
import { getEnrollmentStatusLabel } from "../enrollmentStatus";
import { ENROLL_COURSE_MUTATION } from "../../../graphql/mutations/enrollments";
import { CREATE_PAYMENT_SESSION_MUTATION } from "../../../graphql/mutations/paymentSession";
import { CHECK_ENROLLMENT_QUERY } from "../../../graphql/queries/enrollments";
import type { PaymentSession } from "../../payment/payment.types";
import { Button } from "../../../shared/components/Button";
import { extractAppError } from "../../../shared/lib/formErrors";

type EnrollmentCTAProps = {
  course: Course;
  isOwner?: boolean;
};

type CheckEnrollmentData = {
  checkEnrollment: Enrollment | null;
};

type EnrollCourseData = {
  enrollCourse: Enrollment;
};

type CreatePaymentSessionData = {
  createPaymentSession: PaymentSession;
};

export function EnrollmentCTA({ course, isOwner = false }: EnrollmentCTAProps) {
  const auth = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isLearner = Boolean(auth.user?.roles.includes("learner"));
  const shouldCheckEnrollment = auth.status === "authenticated" && isLearner;
  const {
    data,
    loading: checkingEnrollment,
    error: enrollmentError,
    refetch
  } = useQuery<CheckEnrollmentData, { courseId: string }>(CHECK_ENROLLMENT_QUERY, {
    variables: {
      courseId: course._id
    },
    skip: !shouldCheckEnrollment,
    fetchPolicy: "cache-and-network"
  });
  const [enrollCourse, enrollState] = useMutation<EnrollCourseData, { courseId: string }>(
    ENROLL_COURSE_MUTATION
  );
  const [createPaymentSession, paymentState] = useMutation<
    CreatePaymentSessionData,
    { courseId: string }
  >(CREATE_PAYMENT_SESSION_MUTATION);

  const enrollment = data?.checkEnrollment ?? null;
  const isBusy = enrollState.loading || paymentState.loading;
  const nextPath = `${location.pathname}${location.search}`;
  const loginPath = `/login?next=${encodeURIComponent(nextPath)}`;
  const actionError = enrollState.error ?? paymentState.error ?? enrollmentError;
  const appError = actionError ? extractAppError(actionError) : null;

  async function handleFreeEnroll() {
    try {
      const result = await enrollCourse({
        variables: {
          courseId: course._id
        }
      });
      const nextEnrollment = result.data?.enrollCourse;

      if (nextEnrollment) {
        await refetch();
        navigate(`/learn/enrollments/${nextEnrollment._id}/progress`);
      }
    } catch (error) {
      const nextError = extractAppError(error);

      if (nextError.code === "CONFLICT") {
        await refetch();
      }
    }
  }

  async function handlePaidEnroll() {
    try {
      const result = await createPaymentSession({
        variables: {
          courseId: course._id
        }
      });
      const session = result.data?.createPaymentSession;

      if (session) {
        navigate(`/payments/${session._id}`);
      }
    } catch (error) {
      const nextError = extractAppError(error);

      if (nextError.code === "CONFLICT") {
        await refetch();
      }
    }
  }

  if (auth.status === "loading") {
    return <Button disabled>Checking access</Button>;
  }

  if (isOwner || (auth.user && !isLearner)) {
    return (
      <div className="enrollment-cta enrollment-cta--muted">
        <p className="eyebrow">Learning access</p>
        <h2>View-only for this account</h2>
        <p className="lede">
          Learner enrollment is available only for learner accounts. Instructors manage this course
          from the studio.
        </p>
      </div>
    );
  }

  if (!auth.user) {
    return (
      <div className="enrollment-cta">
        <p className="eyebrow">Learning access</p>
        <h2>{course.price > 0 ? "Paid mock checkout" : "Free enrollment"}</h2>
        <p className="lede">Sign in with a learner account to enroll and continue learning.</p>
        <div className="action-row">
          <Button asChild>
            <Link to={loginPath}>Sign in to enroll</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (checkingEnrollment && !data) {
    return (
      <div className="enrollment-cta">
        <p className="eyebrow">Learning access</p>
        <h2>Checking enrollment</h2>
        <Button disabled>Loading</Button>
      </div>
    );
  }

  if (enrollment?.status === "active" || enrollment?.status === "completed") {
    const label = enrollment.status === "completed" ? "Review course" : "Continue learning";

    return (
      <div className="enrollment-cta">
        <p className="eyebrow">Learning access</p>
        <h2>{getEnrollmentStatusLabel(enrollment.status)} enrollment</h2>
        <p className="lede">
          Your progress is {Math.round(enrollment.progress_percent)}%. Continue from the course
          progress page.
        </p>
        <div className="action-row">
          <Button asChild>
            <Link to={`/learn/enrollments/${enrollment._id}/progress`}>{label}</Link>
          </Button>
        </div>
      </div>
    );
  }

  const isPaidCourse = course.price > 0;
  const ctaLabel = isPaidCourse
    ? enrollment?.status === "cancelled"
      ? "Create mock payment again"
      : "Enroll with mock payment"
    : enrollment?.status === "cancelled"
      ? "Re-enroll for free"
      : "Enroll for free";

  return (
    <div className="enrollment-cta">
      <p className="eyebrow">Learning access</p>
      <h2>{isPaidCourse ? "Mock payment enrollment" : "Free enrollment"}</h2>
      <p className="lede">
        {isPaidCourse
          ? `This MVP uses a simulated checkout for ${formatCoursePrice(course.price)}. No bank or real provider is called.`
          : "Enroll now to unlock all lessons and track your progress."}
      </p>
      {appError ? <p className="inline-alert">{appError.message}</p> : null}
      <div className="action-row">
        <Button
          type="button"
          disabled={isBusy}
          onClick={() => void (isPaidCourse ? handlePaidEnroll() : handleFreeEnroll())}
        >
          {isBusy ? "Processing" : ctaLabel}
        </Button>
        {enrollment?.status === "cancelled" ? (
          <span className="status-pill status-pill--cancelled">cancelled</span>
        ) : null}
      </div>
    </div>
  );
}
