import { useState, type FormEvent } from "react";
import { Button } from "../../../shared/components/Button";
import { FormField } from "../../../shared/components/FormField";
import type { CourseSection, CreateSectionInput, UpdateSectionInput } from "../content.types";

export type SectionFormValues = {
  title: string;
  description: string;
};

export type SectionFormErrors = Partial<Record<keyof SectionFormValues | "form", string>>;

type SectionFormProps = {
  mode: "create" | "edit";
  courseId?: string;
  section?: CourseSection;
  isSubmitting?: boolean;
  submitLabel?: string;
  onCancel?: () => void;
  onSubmit: (input: CreateSectionInput | UpdateSectionInput) => Promise<void> | void;
};

function validateSection(values: SectionFormValues): SectionFormErrors {
  const errors: SectionFormErrors = {};
  const title = values.title.trim();

  if (title.length < 2 || title.length > 150) {
    errors.title = "Section title must be between 2 and 150 characters.";
  }

  if (values.description.trim().length > 500) {
    errors.description = "Section description must be 500 characters or fewer.";
  }

  return errors;
}

export function SectionForm({
  mode,
  courseId,
  section,
  isSubmitting = false,
  submitLabel,
  onCancel,
  onSubmit
}: SectionFormProps) {
  const [values, setValues] = useState<SectionFormValues>({
    title: section?.title ?? "",
    description: section?.description ?? ""
  });
  const [errors, setErrors] = useState<SectionFormErrors>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateSection(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const payload = {
      ...(mode === "create" ? { course_id: courseId ?? "" } : {}),
      title: values.title.trim(),
      description: values.description.trim() || null
    };

    await onSubmit(payload);

    if (mode === "create") {
      setValues({
        title: "",
        description: ""
      });
    }
  }

  return (
    <form className="stack-form section-form" onSubmit={(event) => void handleSubmit(event)}>
      <FormField
        label="Section title"
        name="section-title"
        value={values.title}
        error={errors.title}
        onChange={(event) => setValues({ ...values, title: event.target.value })}
      />
      <FormField
        multiline
        label="Section description"
        name="section-description"
        value={values.description}
        error={errors.description}
        onChange={(event) => setValues({ ...values, description: event.target.value })}
      />
      <div className="form-actions">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving" : (submitLabel ?? (mode === "create" ? "Add section" : "Save"))}
        </Button>
        {onCancel ? (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  );
}
