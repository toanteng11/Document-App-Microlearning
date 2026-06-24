import { useQuery } from "@apollo/client/react";
import { Link, useParams } from "react-router-dom";
import { CourseHero } from "../features/catalog/components/CourseHero";
import { CourseOutlinePreview } from "../features/catalog/components/CourseOutlinePreview";
import type { Course } from "../features/catalog/course.types";
import { useAuth } from "../features/auth/useAuth";
import { GET_COURSE_DETAIL_QUERY } from "../graphql/queries/courses";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { extractAppError } from "../shared/lib/formErrors";

export function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const auth = useAuth();
  const { data, loading, error, refetch } = useQuery<
    { getCourseById: Course | null },
    { id: string }
  >(GET_COURSE_DETAIL_QUERY, {
    variables: {
      id: courseId ?? ""
    },
    skip: !courseId
  });

  if (!courseId) {
    return <ErrorState title="Course URL is missing an ID" />;
  }

  if (loading && !data) {
    return <LoadingState title="Loading course detail" />;
  }

  if (error && !data) {
    const appError = extractAppError(error);

    return (
      <ErrorState
        title={appError.code === "NOT_FOUND" ? "Course not found" : "Could not load course"}
        description={appError.message}
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
    );
  }

  const course = data?.getCourseById;

  if (!course) {
    return (
      <ErrorState
        title="Course not found"
        description="The course may be draft, archived or unavailable."
      />
    );
  }

  const isOwner =
    auth.user?.roles.includes("instructor") && auth.user._id === course.instructor._id;

  return (
    <section className="page-stack">
      <CourseHero course={course} />

      <section className="content-band">
        <p className="eyebrow">Access</p>
        <h2>{course.price > 0 ? "Paid course" : "Free course"}</h2>
        <p className="lede">
          Course-specific enrollment and mock checkout are planned for Sprint 4. This screen now
          shows the correct catalog/detail state without granting access.
        </p>
        <div className="action-row">
          <Button type="button" disabled>
            {course.price > 0 ? "Checkout available in Sprint 4" : "Enroll available in Sprint 4"}
          </Button>
          {isOwner ? (
            <>
              <Button asChild variant="secondary">
                <Link to={`/instructor/courses/${course._id}/edit`}>Edit course</Link>
              </Button>
              <Button asChild variant="ghost">
                <Link to={`/instructor/courses/${course._id}/content`}>Content checklist</Link>
              </Button>
            </>
          ) : null}
        </div>
      </section>

      <CourseOutlinePreview sections={course.sections} />
    </section>
  );
}
