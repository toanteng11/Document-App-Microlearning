import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../../../shared/components/Button";
import type {
  CourseLesson,
  CourseSection,
  CreateSectionInput,
  UpdateSectionInput
} from "../content.types";
import { lessonTypeOptions } from "../lessonContent";
import { LessonList } from "./LessonList";
import { ReorderControls } from "./ReorderControls";
import { SectionForm } from "./SectionForm";

type ContentTreeProps = {
  courseId: string;
  sections: CourseSection[];
  isBusy?: boolean;
  onCreateSection: (input: CreateSectionInput) => Promise<void> | void;
  onUpdateSection: (id: string, input: UpdateSectionInput) => Promise<void> | void;
  onDeleteSection: (id: string) => Promise<void> | void;
  onReorderSections: (sectionIds: string[]) => Promise<void> | void;
  onReorderLessons: (sectionId: string, lessonIds: string[]) => Promise<void> | void;
  onDeleteLesson: (id: string) => Promise<void> | void;
};

function moveItem<T>(items: T[], index: number, direction: "up" | "down") {
  const nextIndex = direction === "up" ? index - 1 : index + 1;

  if (nextIndex < 0 || nextIndex >= items.length) {
    return items;
  }

  const nextItems = [...items];
  const [item] = nextItems.splice(index, 1);
  nextItems.splice(nextIndex, 0, item);

  return nextItems;
}

function sortLessons(lessons?: CourseLesson[] | null) {
  return [...(lessons ?? [])].sort((a, b) => a.order - b.order);
}

export function ContentTree({
  courseId,
  sections,
  isBusy = false,
  onCreateSection,
  onUpdateSection,
  onDeleteSection,
  onReorderSections,
  onReorderLessons,
  onDeleteLesson
}: ContentTreeProps) {
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const sortedSections = [...sections].sort((a, b) => a.order - b.order);

  async function handleMoveSection(index: number, direction: "up" | "down") {
    const reorderedSections = moveItem(sortedSections, index, direction);

    await onReorderSections(reorderedSections.map((section) => section._id));
  }

  return (
    <section className="content-band content-manager">
      <div className="content-manager__header">
        <div>
          <p className="eyebrow">Content tree</p>
          <h2>Sections and lessons</h2>
        </div>
      </div>

      <section className="content-create-panel" aria-labelledby="add-section-heading">
        <div>
          <h3 id="add-section-heading">Add section</h3>
          <p className="lede">Group micro lessons into a short, scannable path.</p>
        </div>
        <SectionForm
          mode="create"
          courseId={courseId}
          isSubmitting={isBusy}
          onSubmit={(input) => onCreateSection(input as CreateSectionInput)}
        />
      </section>

      {sortedSections.length === 0 ? (
        <section className="empty-state">
          <p className="eyebrow">Empty</p>
          <h3>No sections yet</h3>
          <p className="lede">
            Create the first section before adding video, flashcard or article lessons.
          </p>
        </section>
      ) : (
        <div className="section-stack">
          {sortedSections.map((section, index) => {
            const lessons = sortLessons(section.lessons);
            const isEditing = editingSectionId === section._id;

            return (
              <article key={section._id} className="section-card">
                <header className="section-card__header">
                  <div>
                    <p className="eyebrow">Section {section.order}</p>
                    {isEditing ? (
                      <SectionForm
                        mode="edit"
                        section={section}
                        isSubmitting={isBusy}
                        onCancel={() => setEditingSectionId(null)}
                        onSubmit={async (input) => {
                          await onUpdateSection(section._id, input as UpdateSectionInput);
                          setEditingSectionId(null);
                        }}
                      />
                    ) : (
                      <>
                        <h3>{section.title}</h3>
                        {section.description ? <p>{section.description}</p> : null}
                        <small>{section.lesson_count} lessons</small>
                      </>
                    )}
                  </div>
                  {!isEditing ? (
                    <div className="section-card__actions">
                      <ReorderControls
                        label={`section ${section.title}`}
                        index={index}
                        total={sortedSections.length}
                        disabled={isBusy}
                        onMove={(direction) => void handleMoveSection(index, direction)}
                      />
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={isBusy}
                        onClick={() => setEditingSectionId(section._id)}
                      >
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={isBusy}
                        onClick={() => void onDeleteSection(section._id)}
                      >
                        Delete
                      </Button>
                    </div>
                  ) : null}
                </header>

                <div className="lesson-type-menu" aria-label={`Add lesson to ${section.title}`}>
                  {lessonTypeOptions.map((option) => (
                    <Button key={option.type} asChild variant="secondary">
                      <Link
                        to={`/instructor/courses/${courseId}/sections/${section._id}/lessons/new/${option.route}`}
                      >
                        Add {option.label}
                      </Link>
                    </Button>
                  ))}
                </div>

                <LessonList
                  lessons={lessons}
                  disabled={isBusy}
                  onReorder={(lessonIds) => onReorderLessons(section._id, lessonIds)}
                  onDelete={onDeleteLesson}
                />
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
