import { useQuery } from "@apollo/client/react";
import { Link, useParams } from "react-router-dom";
import { CourseProgressTree } from "../features/learning/components/CourseProgressTree";
import type { CourseProgressResult } from "../features/learning/learning.types";
import { GET_COURSE_PROGRESS_QUERY } from "../graphql/queries/progress";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";

type CourseProgressData = {
  getCourseProgress: CourseProgressResult;
};

export function LearnerCourseProgressPage() {
  const { enrollmentId } = useParams<{ enrollmentId: string }>();
  const { data, loading, error, refetch } = useQuery<CourseProgressData>(
    GET_COURSE_PROGRESS_QUERY,
    {
      variables: {
        enrollmentId: enrollmentId ?? ""
      },
      skip: !enrollmentId,
      fetchPolicy: "cache-and-network"
    }
  );

  if (!enrollmentId) {
    return <ErrorState title="Enrollment URL is missing an ID" />;
  }

  if (loading && !data) {
    return <LoadingState title="Loading course progress" />;
  }

  if (error) {
    return (
      <ErrorState
        title="Could not load progress"
        description={error.message}
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
    );
  }

  const progress = data?.getCourseProgress;

  if (!progress) {
    return <ErrorState title="Progress not found" />;
  }

  return (
    <section className="page-stack">
      <header className="page-heading page-heading--with-action">
        <div>
          <p className="eyebrow">Course progress</p>
          <h1>{progress.enrollment.course.title}</h1>
          <p className="lede">
            {Math.round(progress.enrollment.progress_percent)}% complete ·{" "}
            {progress.enrollment.status}
          </p>
        </div>
        <Button asChild variant="secondary">
          <Link to="/learn">Dashboard</Link>
        </Button>
      </header>
      {progress.enrollment.status === "completed" ? (
        <div className="success-box">
          <strong>Course completed</strong>
          <span>You can still review any lesson from the outline below.</span>
        </div>
      ) : null}
      <div className="progress-meter" aria-label={`Course progress ${Math.round(progress.enrollment.progress_percent)}%`}>
        <span style={{ width: `${progress.enrollment.progress_percent}%` }} />
      </div>
      <CourseProgressTree progress={progress} />
    </section>
  );
}
