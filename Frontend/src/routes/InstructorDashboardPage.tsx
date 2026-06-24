import { useQuery } from "@apollo/client/react";
import { Link } from "react-router-dom";
import { InstructorCourseTable } from "../features/instructor/components/InstructorCourseTable";
import type { CourseListResult } from "../features/catalog/course.types";
import { GET_MY_COURSES_QUERY } from "../graphql/queries/courses";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { extractAppError } from "../shared/lib/formErrors";

export function InstructorDashboardPage() {
  const { data, loading, error, refetch } = useQuery<
    { getMyCourses: CourseListResult },
    { pagination: { page: number; limit: number } }
  >(GET_MY_COURSES_QUERY, {
    variables: {
      pagination: {
        page: 1,
        limit: 5
      }
    }
  });

  if (loading && !data) {
    return <LoadingState title="Loading instructor dashboard" />;
  }

  if (error && !data) {
    const appError = extractAppError(error);
    return (
      <ErrorState
        title="Could not load instructor dashboard"
        description={appError.message}
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
    );
  }

  const courses = data?.getMyCourses.courses ?? [];
  const total = data?.getMyCourses.pagination.total ?? 0;
  const draftCount = courses.filter((course) => course.status === "draft").length;
  const publishedCount = courses.filter((course) => course.status === "published").length;

  return (
    <section className="page-stack">
      <header className="page-heading">
        <p className="eyebrow">Instructor</p>
        <h1>Course workspace</h1>
        <p className="lede">Create draft courses and prepare content for the next sprint.</p>
      </header>
      <div className="kpi-grid">
        <div>
          <strong>{total}</strong>
          <span>Total courses</span>
        </div>
        <div>
          <strong>{draftCount}</strong>
          <span>Draft in current page</span>
        </div>
        <div>
          <strong>{publishedCount}</strong>
          <span>Published in current page</span>
        </div>
      </div>
      <div className="action-row">
        <Button asChild>
          <Link to="/instructor/courses/new">Create course</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link to="/instructor/courses">View all courses</Link>
        </Button>
      </div>
      {courses.length > 0 ? (
        <InstructorCourseTable courses={courses} />
      ) : (
        <section className="surface-panel">
          <p className="eyebrow">Empty</p>
          <h2>No courses yet</h2>
          <p className="lede">
            Start with a draft course, then add sections and lessons in Sprint 3.
          </p>
        </section>
      )}
    </section>
  );
}
