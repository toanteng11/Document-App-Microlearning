import { useMemo, useState, type FormEvent } from "react";
import { FormField } from "../../../shared/components/FormField";
import { Button } from "../../../shared/components/Button";
import { courseCategories, courseLevels, parseTagsInput } from "../../catalog/courseFilters";
import type { Course, CourseCategory, CourseLevel } from "../../catalog/course.types";
import { FileUploadField } from "../../upload/components/FileUploadField";

export type CourseFormValues = {
  title: string;
  description: string;
  level: CourseLevel;
  category: CourseCategory;
  price: string;
  tags: string;
  thumbnail_url: string;
  is_free_preview: boolean;
};

export type CourseFormErrors = Partial<Record<keyof CourseFormValues | "form", string>>;

type CourseFormProps = {
  course?: Course;
  mode: "create" | "edit";
  isSubmitting: boolean;
  fieldErrors?: CourseFormErrors;
  onSubmit: (values: CourseFormValues) => Promise<void> | void;
};

const defaultValues: CourseFormValues = {
  title: "",
  description: "",
  level: "beginner",
  category: "technology",
  price: "0",
  tags: "",
  thumbnail_url: "",
  is_free_preview: true
};

function toInitialValues(course?: Course): CourseFormValues {
  if (!course) {
    return defaultValues;
  }

  return {
    title: course.title,
    description: course.description,
    level: course.level,
    category: course.category,
    price: String(course.price),
    tags: course.tags.join(", "),
    thumbnail_url: course.thumbnail_url ?? "",
    is_free_preview: course.is_free_preview
  };
}

function validateCourseForm(values: CourseFormValues) {
  const errors: CourseFormErrors = {};
  const price = Number(values.price);

  if (values.title.trim().length < 10 || values.title.trim().length > 200) {
    errors.title = "Title must be between 10 and 200 characters.";
  }

  if (values.description.trim().length < 20) {
    errors.description = "Description must be at least 20 characters.";
  }

  if (!Number.isFinite(price) || price < 0) {
    errors.price = "Price must be greater than or equal to 0.";
  }

  if (values.thumbnail_url.trim() && !URL.canParse(values.thumbnail_url.trim())) {
    errors.thumbnail_url = "Thumbnail URL is invalid.";
  }

  const tags = parseTagsInput(values.tags);

  if (tags.length > 10) {
    errors.tags = "Use 10 tags or fewer.";
  }

  if (tags.some((tag) => tag.length > 30)) {
    errors.tags = "Each tag must be 30 characters or fewer.";
  }

  return errors;
}

export function CourseForm({
  course,
  mode,
  isSubmitting,
  fieldErrors = {},
  onSubmit
}: CourseFormProps) {
  const initialValues = useMemo(() => toInitialValues(course), [course]);
  const [values, setValues] = useState<CourseFormValues>(initialValues);
  const [clientErrors, setClientErrors] = useState<CourseFormErrors>({});
  const errors = {
    ...clientErrors,
    ...fieldErrors
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateCourseForm(values);

    setClientErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    await onSubmit(values);
  }

  return (
    <form className="stack-form" onSubmit={(event) => void handleSubmit(event)}>
      <FormField
        label="Title"
        name="title"
        value={values.title}
        error={errors.title}
        onChange={(event) => setValues({ ...values, title: event.target.value })}
      />
      <FormField
        multiline
        label="Description"
        name="description"
        value={values.description}
        error={errors.description}
        onChange={(event) => setValues({ ...values, description: event.target.value })}
      />
      <div className="form-grid">
        <label className="form-field">
          <span>Level</span>
          <select
            value={values.level}
            onChange={(event) => setValues({ ...values, level: event.target.value as CourseLevel })}
          >
            {courseLevels.map((level) => (
              <option key={level.value} value={level.value}>
                {level.label}
              </option>
            ))}
          </select>
          <span className="field-error">{errors.level ?? ""}</span>
        </label>
        <label className="form-field">
          <span>Category</span>
          <select
            value={values.category}
            onChange={(event) =>
              setValues({ ...values, category: event.target.value as CourseCategory })
            }
          >
            {courseCategories.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
          <span className="field-error">{errors.category ?? ""}</span>
        </label>
      </div>
      <div className="form-grid">
        <FormField
          label="Price"
          name="price"
          type="number"
          min="0"
          value={values.price}
          error={errors.price}
          onChange={(event) => setValues({ ...values, price: event.target.value })}
        />
        <FormField
          label="Tags"
          name="tags"
          value={values.tags}
          error={errors.tags}
          placeholder="react, frontend"
          onChange={(event) => setValues({ ...values, tags: event.target.value })}
        />
      </div>
      <FileUploadField
        label="Thumbnail upload"
        endpoint="course-thumbnail"
        accept="image/jpeg,image/png,image/webp"
        currentUrl={values.thumbnail_url}
        helpText="JPG, PNG or WebP. Max 5MB."
        onUploaded={(publicUrl) => setValues({ ...values, thumbnail_url: publicUrl })}
      />
      <FormField
        label="Thumbnail URL"
        name="thumbnail_url"
        value={values.thumbnail_url}
        error={errors.thumbnail_url}
        onChange={(event) => setValues({ ...values, thumbnail_url: event.target.value })}
      />
      {mode === "edit" ? (
        <>
          <label className="checkbox-field">
            <input
              type="checkbox"
              checked={values.is_free_preview}
              onChange={(event) => setValues({ ...values, is_free_preview: event.target.checked })}
            />
            <span>Allow free preview metadata</span>
          </label>
        </>
      ) : null}
      <div className="form-actions">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving" : mode === "create" ? "Save draft" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
