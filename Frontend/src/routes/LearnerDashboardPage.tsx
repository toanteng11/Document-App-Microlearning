import { useQuery } from "@apollo/client/react";
import { Link } from "react-router-dom";
import { EnrollmentCourseCard } from "../features/enrollment/components/EnrollmentCourseCard";
import type { EnrollmentListResult } from "../features/enrollment/enrollment.types";
import { GET_MY_ENROLLMENTS_QUERY } from "../graphql/queries/enrollments";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";

type MyEnrollmentsData = {
  getMyEnrollments: EnrollmentListResult;
};

export function LearnerDashboardPage() {
  const activeQuery = useQuery<MyEnrollmentsData>(GET_MY_ENROLLMENTS_QUERY, {
    variables: {
      status: "active",
      pagination: {
        page: 1,
        limit: 6
      }
    }
  });
  const completedQuery = useQuery<MyEnrollmentsData>(GET_MY_ENROLLMENTS_QUERY, {
    variables: {
      status: "completed",
      pagination: {
        page: 1,
        limit: 1
      }
    }
  });

  if (activeQuery.loading && !activeQuery.data) {
    return <LoadingState title="Loading learner dashboard" />;
  }

  if (activeQuery.error) {
    return (
      <ErrorState
        title="Could not load learner dashboard"
        description={activeQuery.error.message}
        actionLabel="Retry"
        onAction={() => void activeQuery.refetch()}
      />
    );
  }

  const activeEnrollments = activeQuery.data?.getMyEnrollments.enrollments ?? [];
  const completedTotal = completedQuery.data?.getMyEnrollments.pagination.total ?? 0;
  const activeTotal = activeQuery.data?.getMyEnrollments.pagination.total ?? 0;
  const averageProgress =
    activeEnrollments.length > 0
      ? Math.round(
          activeEnrollments.reduce((total, enrollment) => total + enrollment.progress_percent, 0) /
            activeEnrollments.length
        )
      : 0;

  return (
    <section className="page-stack">
      <header className="page-heading page-heading--with-action">
        <div>
          <p className="eyebrow">Learner workspace</p>
          <h1>Continue learning</h1>
          <p className="lede">Track enrolled courses, progress and the next lesson to open.</p>
        </div>
        <Button asChild variant="secondary">
          <Link to="/learn/courses">My courses</Link>
        </Button>
      </header>

      <section className="kpi-grid">
        <div>
          <strong>{activeTotal}</strong>
          <span>Active courses</span>
        </div>
        <div>
          <strong>{completedTotal}</strong>
          <span>Completed courses</span>
        </div>
        <div>
          <strong>{averageProgress}%</strong>
          <span>Average active progress</span>
        </div>
      </section>

      {activeEnrollments.length === 0 ? (
        <section className="empty-state">
          <h2>No active course yet</h2>
          <p className="empty-copy">Browse the catalog and enroll in a free or paid mock course.</p>
          <Button asChild>
            <Link to="/courses">Browse courses</Link>
          </Button>
        </section>
      ) : (
        <section className="enrollment-grid">
          {activeEnrollments.map((enrollment) => (
            <EnrollmentCourseCard key={enrollment._id} enrollment={enrollment} />
          ))}
        </section>
      )}
    </section>
  );
}
