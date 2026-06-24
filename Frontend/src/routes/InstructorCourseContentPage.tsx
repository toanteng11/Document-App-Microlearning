import { useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FormAlert } from "../features/auth/components/FormAlert";
import { CourseHero } from "../features/catalog/components/CourseHero";
import type { Course } from "../features/catalog/course.types";
import { PublishChecklist } from "../features/instructor/components/PublishChecklist";
import { PUBLISH_COURSE_MUTATION } from "../graphql/mutations/courses";
import { GET_COURSE_DETAIL_QUERY } from "../graphql/queries/courses";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { extractAppError } from "../shared/lib/formErrors";

export function InstructorCourseContentPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const { data, loading, error, refetch } = useQuery<
    { getCourseById: Course | null },
    { id: string }
  >(GET_COURSE_DETAIL_QUERY, {
    variables: {
      id: courseId ?? ""
    },
    skip: !courseId
  });
  const [publishCourse, publishState] = useMutation<{ publishCourse: Course }, { id: string }>(
    PUBLISH_COURSE_MUTATION
  );
  const [blockingField, setBlockingField] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handlePublish() {
    if (!courseId) {
      return;
    }

    setBlockingField(null);
    setFormError(null);
    setSuccessMessage(null);

    try {
      await publishCourse({
        variables: {
          id: courseId
        }
      });
      await refetch();
      setSuccessMessage("Course published");
    } catch (submitError) {
      const appError = extractAppError(submitError);

      if (appError.field === "sections" || appError.field === "lessons") {
        setBlockingField(appError.field);
        setFormError(appError.message);
      } else {
        setFormError(appError.message);
      }
    }
  }

  if (loading && !data) {
    return <LoadingState title="Loading content checklist" />;
  }

  if (error && !data) {
    const appError = extractAppError(error);
    return (
      <ErrorState
        title="Could not load content checklist"
        description={appError.message}
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
    );
  }

  const course = data?.getCourseById;

  if (!course) {
    return <ErrorState title="Course not found" />;
  }

  return (
    <section className="page-stack">
      <CourseHero course={course} />
      {formError ? <FormAlert>{formError}</FormAlert> : null}
      {successMessage ? <FormAlert type="success">{successMessage}</FormAlert> : null}
      <PublishChecklist course={course} blockingField={blockingField} />
      <section className="content-band">
        <p className="eyebrow">Content manager</p>
        <h2>Section and lesson editor comes next</h2>
        <p className="lede">
          Sprint 2 keeps this screen focused on the publish checklist. Sprint 3 will add section
          reorder, lesson creation and lesson type editors.
        </p>
        <div className="action-row">
          <Button onClick={() => void handlePublish()} disabled={publishState.loading}>
            {publishState.loading ? "Checking" : "Run publish check"}
          </Button>
          <Button asChild variant="secondary">
            <Link to={`/instructor/courses/${course._id}/edit`}>Back to edit</Link>
          </Button>
        </div>
      </section>
    </section>
  );
}
