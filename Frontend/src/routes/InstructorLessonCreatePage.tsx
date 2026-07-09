import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FormAlert } from "../features/auth/components/FormAlert";
import { LessonEditorForm } from "../features/content/components/LessonEditorForm";
import type { CourseLesson, CreateLessonInput } from "../features/content/content.types";
import {
  buildLessonMutationInput,
  getLessonTypeFromRoute,
  getLessonTypeLabel,
  type LessonFormErrors,
  type LessonFormValues
} from "../features/content/lessonContent";
import { CREATE_LESSON_MUTATION } from "../graphql/mutations/content";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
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

export function InstructorLessonCreatePage() {
  const { courseId, sectionId, lessonType } = useParams<{
    courseId: string;
    sectionId: string;
    lessonType: string;
  }>();
  const navigate = useNavigate();
  const type = getLessonTypeFromRoute(lessonType);
  const [createLesson] = useMutation<{ createLesson: CourseLesson }, { input: CreateLessonInput }>(
    CREATE_LESSON_MUTATION
  );
  const [fieldErrors, setFieldErrors] = useState<LessonFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!courseId || !sectionId || !type) {
    return <ErrorState title="Lesson route is invalid" />;
  }

  async function handleSubmit(values: LessonFormValues) {
    if (!sectionId || !type) {
      return;
    }

    setIsSubmitting(true);
    setFieldErrors({});
    setFormError(null);

    try {
      await createLesson({
        variables: {
          input: {
            section_id: sectionId,
            type,
            ...buildLessonMutationInput(type, values)
          }
        }
      });
      navigate(`/instructor/courses/${courseId}/content`);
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

  return (
    <section className="surface-panel surface-panel--wide">
      <p className="eyebrow">Create lesson</p>
      <h1>New {getLessonTypeLabel(type)} lesson</h1>
      <p className="lede">
        Add a short lesson to this section. Video upload is URL-based in Sprint 3.
      </p>
      {formError ? <FormAlert>{formError}</FormAlert> : null}
      <LessonEditorForm
        type={type}
        mode="create"
        isSubmitting={isSubmitting}
        fieldErrors={fieldErrors}
        onSubmit={handleSubmit}
      />
      <div className="form-actions form-actions--after">
        <Button asChild variant="secondary">
          <Link to={`/instructor/courses/${courseId}/content`}>Back to content</Link>
        </Button>
      </div>
    </section>
  );
}
