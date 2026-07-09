import { Link } from "react-router-dom";
import type { CourseProgressResult } from "../learning.types";
import { getLessonPlayerPath } from "../lessonNavigation";

type CourseProgressTreeProps = {
  progress: CourseProgressResult;
};

export function CourseProgressTree({ progress }: CourseProgressTreeProps) {
  return (
    <div className="progress-tree">
      {progress.sections.map((section) => (
        <section className="progress-section" key={section.section._id}>
          <div className="progress-section__header">
            <div>
              <h2>{section.section.title}</h2>
              {section.section.description ? <p>{section.section.description}</p> : null}
            </div>
            <span className="status-pill">
              {section.completed_count}/{section.total_count}
            </span>
          </div>
          <ol className="progress-lesson-list">
            {section.lessons.map((item) => (
              <li key={item.lesson._id} className={item.is_completed ? "is-complete" : ""}>
                <span className="progress-dot" aria-hidden="true">
                  {item.is_completed ? "OK" : item.lesson.order}
                </span>
                <div>
                  <strong>{item.lesson.title}</strong>
                  <small>
                    {item.lesson.type} · {item.is_completed ? "Completed" : "Not completed"}
                  </small>
                </div>
                <Link to={getLessonPlayerPath(progress.enrollment._id, item.lesson)}>
                  {item.is_completed ? "Review" : "Start"}
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
