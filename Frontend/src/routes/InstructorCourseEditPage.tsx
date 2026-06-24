import { useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FormAlert } from "../features/auth/components/FormAlert";
import { parseTagsInput } from "../features/catalog/courseFilters";
import type { Course, UpdateCourseInput } from "../features/catalog/course.types";
import {
  CourseForm,
  type CourseFormErrors,
  type CourseFormValues
} from "../features/instructor/components/CourseForm";
import { UPDATE_COURSE_MUTATION } from "../graphql/mutations/courses";
import { GET_COURSE_DETAIL_QUERY } from "../graphql/queries/courses";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { extractAppError } from "../shared/lib/formErrors";

export function InstructorCourseEditPage() {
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
  const [updateCourse] = useMutation<
    { updateCourse: Course },
    { id: string; input: UpdateCourseInput }
  >(UPDATE_COURSE_MUTATION);
  const [fieldErrors, setFieldErrors] = useState<CourseFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(values: CourseFormValues) {
    if (!courseId) {
      return;
    }

    setIsSubmitting(true);
    setFieldErrors({});
    setFormError(null);
    setSuccessMessage(null);

    try {
      await updateCourse({
        variables: {
          id: courseId,
          input: {
            title: values.title.trim(),
            description: values.description.trim(),
            level: values.level,
            category: values.category,
            price: Number(values.price),
            tags: parseTagsInput(values.tags),
            thumbnail_url: values.thumbnail_url.trim() || null,
            is_free_preview: values.is_free_preview
          }
        }
      });
      await refetch();
      setSuccessMessage("Course saved");
    } catch (submitError) {
      const appError = extractAppError(submitError);

      if (appError.field) {
        setFieldErrors({ [appError.field]: appError.message });
      } else {
        setFormError(appError.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loading && !data) {
    return <LoadingState title="Loading course editor" />;
  }

  if (error && !data) {
    const appError = extractAppError(error);
    return (
      <ErrorState
        title={appError.code === "FORBIDDEN" ? "Forbidden" : "Could not load course"}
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
    <section className="surface-panel surface-panel--wide">
      <p className="eyebrow">Edit course</p>
      <h1>{course.title}</h1>
      <p className="lede">Update course metadata before adding sections and lessons.</p>
      {formError ? <FormAlert>{formError}</FormAlert> : null}
      {successMessage ? <FormAlert type="success">{successMessage}</FormAlert> : null}
      <CourseForm
        key={`${course._id}-${course.updated_at}`}
        mode="edit"
        course={course}
        isSubmitting={isSubmitting}
        fieldErrors={fieldErrors}
        onSubmit={handleSubmit}
      />
      <div className="form-actions form-actions--after">
        <Button asChild variant="secondary">
          <Link to={`/instructor/courses/${course._id}/content`}>Open content checklist</Link>
        </Button>
      </div>
    </section>
  );
}
