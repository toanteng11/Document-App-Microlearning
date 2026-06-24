import type { CourseSection } from "../course.types";

type CourseOutlinePreviewProps = {
  sections?: CourseSection[] | null;
};

export function CourseOutlinePreview({ sections }: CourseOutlinePreviewProps) {
  if (!sections?.length) {
    return (
      <section className="content-band">
        <p className="eyebrow">Outline</p>
        <h2>Preview content is not available yet</h2>
        <p className="lede">
          Section and lesson authoring belongs to Sprint 3. The course metadata is ready, and the
          outline will appear here after content is added.
        </p>
      </section>
    );
  }

  return (
    <section className="content-band">
      <p className="eyebrow">Outline</p>
      <h2>Course outline</h2>
      <ol className="outline-list">
        {sections.map((section) => (
          <li key={section._id}>
            <strong>{section.title}</strong>
            <span>{section.lesson_count} lessons</span>
            {section.description ? <p>{section.description}</p> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
