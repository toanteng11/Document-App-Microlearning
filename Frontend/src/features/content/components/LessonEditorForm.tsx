import { useMemo, useState, type FormEvent } from "react";
import { Button } from "../../../shared/components/Button";
import { FormField } from "../../../shared/components/FormField";
import { FileUploadField } from "../../upload/components/FileUploadField";
import type { CourseLesson, Flashcard, LessonType } from "../content.types";
import {
  defaultLessonFormValues,
  getLessonTypeLabel,
  lessonToFormValues,
  validateLessonForm,
  type LessonFormErrors,
  type LessonFormValues
} from "../lessonContent";

type LessonEditorFormProps = {
  type: LessonType;
  lesson?: CourseLesson;
  mode: "create" | "edit";
  isSubmitting?: boolean;
  fieldErrors?: LessonFormErrors;
  onSubmit: (values: LessonFormValues) => Promise<void> | void;
};

function updateCard(cards: Flashcard[], index: number, patch: Partial<Flashcard>) {
  return cards.map((card, currentIndex) =>
    currentIndex === index
      ? {
          ...card,
          ...patch
        }
      : card
  );
}

export function LessonEditorForm({
  type,
  lesson,
  mode,
  isSubmitting = false,
  fieldErrors = {},
  onSubmit
}: LessonEditorFormProps) {
  const initialValues = useMemo(
    () => (lesson ? lessonToFormValues(lesson) : defaultLessonFormValues(type)),
    [lesson, type]
  );
  const [values, setValues] = useState<LessonFormValues>(initialValues);
  const [clientErrors, setClientErrors] = useState<LessonFormErrors>({});
  const errors = {
    ...clientErrors,
    ...fieldErrors
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateLessonForm(type, values);

    setClientErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    await onSubmit(values);
  }

  function addCard() {
    setValues({
      ...values,
      cards: [
        ...values.cards,
        {
          front: "",
          back: ""
        }
      ]
    });
  }

  function removeCard(index: number) {
    if (values.cards.length <= 2) {
      setClientErrors({
        ...clientErrors,
        cards: "Flashcard lessons need at least 2 cards."
      });
      return;
    }

    setValues({
      ...values,
      cards: values.cards.filter((_card, currentIndex) => currentIndex !== index)
    });
  }

  return (
    <form className="stack-form lesson-editor" onSubmit={(event) => void handleSubmit(event)}>
      <section className="lesson-editor__section">
        <p className="eyebrow">{getLessonTypeLabel(type)} lesson</p>
        <FormField
          label="Lesson title"
          name="title"
          value={values.title}
          error={errors.title}
          onChange={(event) => setValues({ ...values, title: event.target.value })}
        />
        <div className="form-grid">
          <FormField
            label="Duration minutes"
            name="duration_min"
            type="number"
            min="0"
            step="0.5"
            value={values.duration_min}
            error={errors.duration_min}
            onChange={(event) => setValues({ ...values, duration_min: event.target.value })}
          />
          <label className="checkbox-field checkbox-field--inline">
            <input
              type="checkbox"
              checked={values.is_free_preview}
              onChange={(event) =>
                setValues({
                  ...values,
                  is_free_preview: event.target.checked
                })
              }
            />
            <span>Free preview lesson</span>
          </label>
        </div>
      </section>

      {type === "video" ? (
        <section className="lesson-editor__section">
          <FileUploadField
            label="Video upload"
            endpoint="lesson-video"
            accept="video/mp4,video/webm"
            currentUrl={values.video_url}
            helpText="MP4 or WebM. Max 500MB."
            onUploaded={(publicUrl) => setValues({ ...values, video_url: publicUrl })}
          />
          <FormField
            label="Video URL"
            name="video_url"
            value={values.video_url}
            error={errors.video_url}
            placeholder="https://example.com/lesson.mp4"
            onChange={(event) => setValues({ ...values, video_url: event.target.value })}
          />
          <FileUploadField
            label="Video thumbnail upload"
            endpoint="lesson-thumbnail"
            accept="image/jpeg,image/png,image/webp"
            currentUrl={values.thumbnail_url}
            helpText="JPG, PNG or WebP. Max 5MB."
            onUploaded={(publicUrl) => setValues({ ...values, thumbnail_url: publicUrl })}
          />
          <div className="form-grid">
            <FormField
              label="Video duration seconds"
              name="duration_seconds"
              type="number"
              min="1"
              value={values.duration_seconds}
              error={errors.duration_seconds}
              onChange={(event) => setValues({ ...values, duration_seconds: event.target.value })}
            />
            <FormField
              label="Thumbnail URL"
              name="thumbnail_url"
              value={values.thumbnail_url}
              error={errors.thumbnail_url}
              onChange={(event) => setValues({ ...values, thumbnail_url: event.target.value })}
            />
          </div>
          <FormField
            multiline
            label="Transcript"
            name="transcript"
            value={values.transcript}
            error={errors.transcript}
            onChange={(event) => setValues({ ...values, transcript: event.target.value })}
          />
        </section>
      ) : null}

      {type === "flashcard" ? (
        <section className="lesson-editor__section">
          <div className="form-actions">
            <div>
              <p className="eyebrow">Flashcards</p>
              <h2>Cards</h2>
            </div>
            <Button type="button" variant="secondary" onClick={addCard}>
              Add card
            </Button>
          </div>
          {errors.cards ? <p className="field-error">{errors.cards}</p> : null}
          <div className="flashcard-stack">
            {values.cards.map((card, index) => (
              <fieldset key={`card-${index}`} className="flashcard-editor">
                <legend>Card {index + 1}</legend>
                <FormField
                  label={`Card ${index + 1} front`}
                  name={`card-${index}-front`}
                  value={card.front}
                  onChange={(event) =>
                    setValues({
                      ...values,
                      cards: updateCard(values.cards, index, {
                        front: event.target.value
                      })
                    })
                  }
                />
                <FormField
                  multiline
                  label={`Card ${index + 1} back`}
                  name={`card-${index}-back`}
                  value={card.back}
                  onChange={(event) =>
                    setValues({
                      ...values,
                      cards: updateCard(values.cards, index, {
                        back: event.target.value
                      })
                    })
                  }
                />
                <Button type="button" variant="ghost" onClick={() => removeCard(index)}>
                  Remove card
                </Button>
              </fieldset>
            ))}
          </div>
        </section>
      ) : null}

      {type === "article" ? (
        <section className="lesson-editor__section">
          <FormField
            multiline
            label="Article body"
            name="body"
            value={values.body}
            error={errors.body}
            onChange={(event) => setValues({ ...values, body: event.target.value })}
          />
          <div className="result-summary">
            <strong>{values.body.trim().length}</strong>
            <span>characters</span>
          </div>
          <FormField
            label="Reading time minutes"
            name="reading_time_min"
            type="number"
            min="0"
            value={values.reading_time_min}
            error={errors.reading_time_min}
            onChange={(event) => setValues({ ...values, reading_time_min: event.target.value })}
          />
        </section>
      ) : null}

      <div className="form-actions">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving" : mode === "create" ? "Create lesson" : "Save lesson"}
        </Button>
      </div>
    </form>
  );
}
