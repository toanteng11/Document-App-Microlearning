import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import type { CourseLesson } from "../../catalog/course.types";
import type { CourseProgressResult, LessonProgressItem } from "../learning.types";
import { findNeighborLessons, getLessonPlayerPath } from "../lessonNavigation";
import { Button } from "../../../shared/components/Button";

type LessonPlayerShellProps = {
  progress: CourseProgressResult;
  lesson: CourseLesson;
  children: ReactNode;
};

export function LessonPlayerShell({ progress, lesson, children }: LessonPlayerShellProps) {
  const neighbors = findNeighborLessons(progress, lesson._id);

  return (
    <section className="lesson-player">
      <header className="lesson-player__header">
        <div>
          <Link to={`/learn/enrollments/${progress.enrollment._id}/progress`}>Back to progress</Link>
          <h1>{lesson.title}</h1>
          <div className="metadata-row">
            <span className={`lesson-type lesson-type--${lesson.type}`}>{lesson.type}</span>
            <span className="status-pill">{progress.enrollment.status}</span>
          </div>
        </div>
        <span className="status-pill">{Math.round(progress.enrollment.progress_percent)}%</span>
      </header>
      <div className="lesson-player__grid">
        <div className="lesson-player__main">{children}</div>
        <aside className="lesson-player__side">
          <h2>Course outline</h2>
          <ol className="compact-lesson-nav">
            {progress.sections.flatMap((section) =>
              section.lessons.map((item) => (
                <OutlineLink
                  key={item.lesson._id}
                  item={item}
                  enrollmentId={progress.enrollment._id}
                  active={item.lesson._id === lesson._id}
                />
              ))
            )}
          </ol>
        </aside>
      </div>
      <footer className="lesson-player__footer">
        {neighbors.previous ? (
          <Button asChild variant="secondary">
            <Link to={getLessonPlayerPath(progress.enrollment._id, neighbors.previous.lesson)}>
              Previous
            </Link>
          </Button>
        ) : (
          <Button type="button" variant="secondary" disabled>
            Previous
          </Button>
        )}
        {neighbors.next ? (
          <Button asChild variant="secondary">
            <Link to={getLessonPlayerPath(progress.enrollment._id, neighbors.next.lesson)}>Next</Link>
          </Button>
        ) : (
          <Button type="button" variant="secondary" disabled>
            Next
          </Button>
        )}
      </footer>
    </section>
  );
}

function OutlineLink({
  item,
  enrollmentId,
  active
}: {
  item: LessonProgressItem;
  enrollmentId: string;
  active: boolean;
}) {
  return (
    <li className={active ? "is-active" : ""}>
      <Link to={getLessonPlayerPath(enrollmentId, item.lesson)}>
        <span>{item.is_completed ? "OK" : item.lesson.order}</span>
        {item.lesson.title}
      </Link>
    </li>
  );
}
