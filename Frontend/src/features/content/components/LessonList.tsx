import { Link } from "react-router-dom";
import { Button } from "../../../shared/components/Button";
import type { CourseLesson, LessonType } from "../content.types";
import {
  buildLessonContentPreview,
  getLessonRouteSegment,
  getLessonTypeLabel
} from "../lessonContent";
import { LessonTypeBadge } from "./LessonTypeBadge";
import { ReorderControls } from "./ReorderControls";

type LessonListProps = {
  lessons: CourseLesson[];
  disabled?: boolean;
  onReorder: (lessonIds: string[]) => Promise<void> | void;
  onDelete: (lessonId: string) => Promise<void> | void;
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

function editRouteForLesson(lesson: CourseLesson) {
  return `/instructor/lessons/${lesson._id}/${getLessonRouteSegment(lesson.type)}`;
}

export function LessonList({ lessons, disabled = false, onReorder, onDelete }: LessonListProps) {
  if (lessons.length === 0) {
    return <p className="empty-copy">No lessons in this section yet.</p>;
  }

  async function handleMove(index: number, direction: "up" | "down") {
    const reorderedLessons = moveItem(lessons, index, direction);

    await onReorder(reorderedLessons.map((lesson) => lesson._id));
  }

  return (
    <ol className="lesson-list">
      {lessons.map((lesson, index) => (
        <li key={lesson._id} className="lesson-row">
          <div className="lesson-row__main">
            <LessonTypeBadge type={lesson.type} />
            <div>
              <strong>{lesson.title}</strong>
              <small>
                {getLessonTypeLabel(lesson.type as LessonType)}
                {lesson.duration_min ? ` · ${lesson.duration_min} min` : ""}
                {lesson.is_free_preview ? " · Free preview" : " · Locked"}
                {` · ${buildLessonContentPreview(lesson.content)}`}
              </small>
            </div>
          </div>
          <div className="lesson-row__actions">
            <ReorderControls
              label={`lesson ${lesson.title}`}
              index={index}
              total={lessons.length}
              disabled={disabled}
              onMove={(direction) => void handleMove(index, direction)}
            />
            <Button asChild variant="secondary">
              <Link to={editRouteForLesson(lesson)}>Edit</Link>
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={disabled}
              onClick={() => void onDelete(lesson._id)}
            >
              Delete
            </Button>
          </div>
        </li>
      ))}
    </ol>
  );
}
