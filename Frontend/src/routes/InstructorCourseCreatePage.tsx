import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FormAlert } from "../features/auth/components/FormAlert";
import {
  CourseForm,
  type CourseFormErrors,
  type CourseFormValues
} from "../features/instructor/components/CourseForm";
import { parseTagsInput } from "../features/catalog/courseFilters";
import type { Course, CreateCourseInput } from "../features/catalog/course.types";
import { CREATE_COURSE_MUTATION } from "../graphql/mutations/courses";
import { extractAppError } from "../shared/lib/formErrors";

export function InstructorCourseCreatePage() {
  const navigate = useNavigate();
  const [createCourse] = useMutation<{ createCourse: Course }, { input: CreateCourseInput }>(
    CREATE_COURSE_MUTATION
  );
  const [fieldErrors, setFieldErrors] = useState<CourseFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(values: CourseFormValues) {
    setIsSubmitting(true);
    setFieldErrors({});
    setFormError(null);

    try {
      const result = await createCourse({
        variables: {
          input: {
            title: values.title.trim(),
            description: values.description.trim(),
            level: values.level,
            category: values.category,
            price: Number(values.price),
            tags: parseTagsInput(values.tags),
            ...(values.thumbnail_url.trim()
              ? {
                  thumbnail_url: values.thumbnail_url.trim()
                }
              : {})
          }
        }
      });

      const courseId = result.data?.createCourse._id;

      if (courseId) {
        navigate(`/instructor/courses/${courseId}/edit`);
      }
    } catch (error) {
      const appError = extractAppError(error);

      if (appError.field) {
        setFieldErrors({ [appError.field]: appError.message });
      } else {
        setFormError(appError.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="surface-panel surface-panel--wide">
      <p className="eyebrow">Create course</p>
      <h1>Save a new draft</h1>
      <p className="lede">
        Sprint 2 stores course metadata. Sections and lessons will be added in Sprint 3.
      </p>
      {formError ? <FormAlert>{formError}</FormAlert> : null}
      <CourseForm
        mode="create"
        isSubmitting={isSubmitting}
        fieldErrors={fieldErrors}
        onSubmit={handleSubmit}
      />
    </section>
  );
}
