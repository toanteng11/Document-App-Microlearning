import type { Course } from "../../catalog/course.types";

type PublishChecklistProps = {
  course: Course;
  blockingField?: string | null;
};

type ChecklistItem = {
  id: string;
  label: string;
  complete: boolean;
  required: boolean;
  message: string;
};

export function PublishChecklist({ course, blockingField }: PublishChecklistProps) {
  const sections = course.sections ?? [];
  const lessons = sections.flatMap((section) => section.lessons ?? []);
  const items: ChecklistItem[] = [
    {
      id: "info",
      label: "Course information is complete",
      complete: Boolean(course.title && course.description && course.level && course.category),
      required: true,
      message: "Title, description, level and category are required."
    },
    {
      id: "sections",
      label: "At least one section exists",
      complete: sections.length > 0 && blockingField !== "sections",
      required: true,
      message: "Create at least one section before publishing."
    },
    {
      id: "lessons",
      label: "Every section has at least one lesson",
      complete: sections.length > 0 && sections.every((section) => section.lesson_count > 0),
      required: true,
      message: "Each section needs at least one video, flashcard or article lesson."
    },
    {
      id: "preview",
      label: "At least one free preview lesson",
      complete: lessons.some((lesson) => lesson.is_free_preview),
      required: false,
      message: "Recommended so learners can preview course quality before enrollment."
    },
    {
      id: "thumbnail",
      label: "Thumbnail is recommended",
      complete: Boolean(course.thumbnail_url),
      required: false,
      message: "This is a recommendation, not a hard publish block."
    }
  ];

  return (
    <section className="content-band">
      <p className="eyebrow">Publish checklist</p>
      <h2>Ready to publish?</h2>
      <ul className="checklist">
        {items.map((item) => (
          <li
            key={item.id}
            className={[
              item.complete ? "is-complete" : "",
              !item.required && !item.complete ? "is-recommendation" : ""
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <span aria-hidden="true">{item.complete ? "OK" : "!"}</span>
            <div>
              <strong>{item.label}</strong>
              <small>{item.message}</small>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
