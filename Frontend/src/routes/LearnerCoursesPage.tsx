import { useQuery } from "@apollo/client/react";
import { useSearchParams } from "react-router-dom";
import { EnrollmentCourseCard } from "../features/enrollment/components/EnrollmentCourseCard";
import { EnrollmentTabs } from "../features/enrollment/components/EnrollmentTabs";
import type {
  EnrollmentListResult,
  EnrollmentStatus
} from "../features/enrollment/enrollment.types";
import { enrollmentStatusTabs } from "../features/enrollment/enrollmentStatus";
import { GET_MY_ENROLLMENTS_QUERY } from "../graphql/queries/enrollments";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";

type MyEnrollmentsData = {
  getMyEnrollments: EnrollmentListResult;
};

function normalizeStatus(value: string | null): EnrollmentStatus {
  return enrollmentStatusTabs.some((tab) => tab.value === value)
    ? (value as EnrollmentStatus)
    : "active";
}

export function LearnerCoursesPage() {
  const [searchParams] = useSearchParams();
  const status = normalizeStatus(searchParams.get("status"));
  const { data, loading, error, refetch } = useQuery<MyEnrollmentsData>(
    GET_MY_ENROLLMENTS_QUERY,
    {
      variables: {
        status,
        pagination: {
          page: 1,
          limit: 20
        }
      }
    }
  );

  if (loading && !data) {
    return <LoadingState title="Loading my courses" />;
  }

  if (error) {
    return (
      <ErrorState
        title="Could not load my courses"
        description={error.message}
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
    );
  }

  const enrollments = data?.getMyEnrollments.enrollments ?? [];

  return (
    <section className="page-stack">
      <header className="page-heading">
        <p className="eyebrow">My courses</p>
        <h1>Enrollment library</h1>
        <p className="lede">Filter active, completed and cancelled course enrollments.</p>
      </header>
      <EnrollmentTabs activeStatus={status} />
      {enrollments.length === 0 ? (
        <section className="empty-state">
          <h2>No {status} courses</h2>
          <p className="empty-copy">This tab has no enrollment yet.</p>
        </section>
      ) : (
        <section className="enrollment-grid">
          {enrollments.map((enrollment) => (
            <EnrollmentCourseCard key={enrollment._id} enrollment={enrollment} />
          ))}
        </section>
      )}
    </section>
  );
}
