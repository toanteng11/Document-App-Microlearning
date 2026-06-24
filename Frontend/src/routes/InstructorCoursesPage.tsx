import { useQuery } from "@apollo/client/react";
import { Link, useSearchParams } from "react-router-dom";
import { InstructorCourseTable } from "../features/instructor/components/InstructorCourseTable";
import { StatusTabs } from "../features/instructor/components/StatusTabs";
import type { CourseListResult, CourseStatus } from "../features/catalog/course.types";
import { GET_MY_COURSES_QUERY } from "../graphql/queries/courses";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { extractAppError } from "../shared/lib/formErrors";

export function InstructorCoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = (searchParams.get("status") as CourseStatus | null) ?? "all";
  const variables = {
    status: status === "all" ? null : status,
    pagination: {
      page: 1,
      limit: 50
    }
  };
  const { data, loading, error, refetch } = useQuery<
    { getMyCourses: CourseListResult },
    typeof variables
  >(GET_MY_COURSES_QUERY, {
    variables
  });

  function changeStatus(nextStatus: CourseStatus | "all") {
    const params = new URLSearchParams();

    if (nextStatus !== "all") {
      params.set("status", nextStatus);
    }

    setSearchParams(params);
  }

  if (loading && !data) {
    return <LoadingState title="Loading my courses" />;
  }

  if (error && !data) {
    const appError = extractAppError(error);
    return (
      <ErrorState
        title="Could not load courses"
        description={appError.message}
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
    );
  }

  const courses = data?.getMyCourses.courses ?? [];

  return (
    <section className="page-stack">
      <header className="page-heading page-heading--with-action">
        <div>
          <p className="eyebrow">Instructor courses</p>
          <h1>My courses</h1>
          <p className="lede">Manage draft, published and archived courses.</p>
        </div>
        <Button asChild>
          <Link to="/instructor/courses/new">Create course</Link>
        </Button>
      </header>
      <StatusTabs value={status} onChange={changeStatus} />
      {courses.length > 0 ? (
        <InstructorCourseTable courses={courses} />
      ) : (
        <section className="surface-panel">
          <p className="eyebrow">Empty</p>
          <h2>No courses in this status</h2>
          <p className="lede">Create a new draft or clear the status filter.</p>
          <div className="action-row">
            <Button asChild>
              <Link to="/instructor/courses/new">Create course</Link>
            </Button>
            <Button variant="secondary" onClick={() => changeStatus("all")}>
              Show all
            </Button>
          </div>
        </section>
      )}
    </section>
  );
}
