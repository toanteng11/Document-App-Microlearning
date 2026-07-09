import { useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FormAlert } from "../features/auth/components/FormAlert";
import { LessonEditorForm } from "../features/content/components/LessonEditorForm";
import type { CourseLesson, UpdateLessonInput } from "../features/content/content.types";
import {
  buildLessonMutationInput,
  getLessonRouteSegment,
  getLessonTypeFromRoute,
  getLessonTypeLabel,
  type LessonFormErrors,
  type LessonFormValues
} from "../features/content/lessonContent";
import { UPDATE_LESSON_MUTATION } from "../graphql/mutations/content";
import { GET_LESSON_BY_ID_QUERY } from "../graphql/queries/content";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { extractAppError } from "../shared/lib/formErrors";

function fieldToLessonError(field?: string): keyof LessonFormErrors {
  const map: Record<string, keyof LessonFormErrors> = {
    title: "title",
    duration_min: "duration_min",
    is_free_preview: "is_free_preview",
    content: "form",
    "content.video_url": "video_url",
    "content.thumbnail_url": "thumbnail_url",
    "content.duration_seconds": "duration_seconds",
    "content.transcript": "transcript",
    "content.cards": "cards",
    "content.body": "body",
    "content.reading_time_min": "reading_time_min"
  };

  return field ? (map[field] ?? "form") : "form";
}

export function InstructorLessonEditPage() {
  const { lessonId, lessonType } = useParams<{
    lessonId: string;
    lessonType: string;
  }>();
  const navigate = useNavigate();
  const routeType = getLessonTypeFromRoute(lessonType);
  const { data, loading, error, refetch } = useQuery<
    { getLessonById: CourseLesson | null },
    { id: string }
  >(GET_LESSON_BY_ID_QUERY, {
    variables: {
      id: lessonId ?? ""
    },
    skip: !lessonId
  });
  const [updateLesson] = useMutation<
    { updateLesson: CourseLesson },
    { id: string; input: UpdateLessonInput }
  >(UPDATE_LESSON_MUTATION);
  const [fieldErrors, setFieldErrors] = useState<LessonFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (loading && !data) {
    return <LoadingState title="Loading lesson editor" />;
  }

  if (error && !data) {
    const appError = extractAppError(error);

    return (
      <ErrorState
        title={appError.code === "FORBIDDEN" ? "Forbidden" : "Could not load lesson"}
        description={appError.message}
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
    );
  }

  const lesson = data?.getLessonById;

  if (!lesson) {
    return <ErrorState title="Lesson not found" />;
  }

  const type = lesson.type;
  const routeMismatch = routeType !== null && routeType !== type;

  async function handleSubmit(values: LessonFormValues) {
    if (!lessonId) {
      return;
    }

    setIsSubmitting(true);
    setFieldErrors({});
    setFormError(null);
    setSuccessMessage(null);

    try {
      await updateLesson({
        variables: {
          id: lessonId,
          input: buildLessonMutationInput(type, values)
        }
      });
      await refetch();
      setSuccessMessage("Lesson saved");
    } catch (submitError) {
      const appError = extractAppError(submitError);
      const field = fieldToLessonError(appError.field);

      if (field === "form") {
        setFormError(appError.message);
      } else {
        setFieldErrors({
          [field]: appError.message
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  if (routeMismatch) {
    return (
      <ErrorState
        title="Lesson type route mismatch"
        description={`This lesson is a ${getLessonTypeLabel(type)} lesson.`}
        actionLabel="Open correct editor"
        onAction={() =>
          navigate(`/instructor/lessons/${lesson._id}/${getLessonRouteSegment(type)}`)
        }
      />
    );
  }

  return (
    <section className="surface-panel surface-panel--wide">
      <p className="eyebrow">Edit lesson</p>
      <h1>{lesson.title}</h1>
      <p className="lede">Update this {getLessonTypeLabel(type).toLowerCase()} lesson.</p>
      {formError ? <FormAlert>{formError}</FormAlert> : null}
      {successMessage ? <FormAlert type="success">{successMessage}</FormAlert> : null}
      <LessonEditorForm
        key={`${lesson._id}-${lesson.updated_at ?? ""}`}
        type={type}
        lesson={lesson}
        mode="edit"
        isSubmitting={isSubmitting}
        fieldErrors={fieldErrors}
        onSubmit={handleSubmit}
      />
      <div className="form-actions form-actions--after">
        <Button asChild variant="secondary">
          <Link to={`/instructor/courses/${lesson.course_id}/content`}>Back to content</Link>
        </Button>
      </div>
    </section>
  );
}
