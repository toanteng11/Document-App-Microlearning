import type { Course } from "../../catalog/course.types";

type PublishChecklistProps = {
  course: Course;
  blockingField?: string | null;
};

type ChecklistItem = {
  id: string;
  label: string;
  complete: boolean;
  message: string;
};

export function PublishChecklist({ course, blockingField }: PublishChecklistProps) {
  const sections = course.sections ?? [];
  const items: ChecklistItem[] = [
    {
      id: "info",
      label: "Course information is complete",
      complete: Boolean(course.title && course.description && course.level && course.category),
      message: "Title, description, level and category are required."
    },
    {
      id: "sections",
      label: "At least one section exists",
      complete: sections.length > 0 && blockingField !== "sections",
      message: "Section authoring is planned for Sprint 3."
    },
    {
      id: "lessons",
      label: "Every section has at least one lesson",
      complete: sections.length > 0 && sections.every((section) => section.lesson_count > 0),
      message: "Lesson authoring is planned for Sprint 3."
    },
    {
      id: "thumbnail",
      label: "Thumbnail is recommended",
      complete: Boolean(course.thumbnail_url),
      message: "This is a recommendation, not a hard publish block."
    }
  ];

  return (
    <section className="content-band">
      <p className="eyebrow">Publish checklist</p>
      <h2>Ready to publish?</h2>
      <ul className="checklist">
        {items.map((item) => (
          <li key={item.id} className={item.complete ? "is-complete" : ""}>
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
