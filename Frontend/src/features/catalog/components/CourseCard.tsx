import { Link } from "react-router-dom";
import type { Course } from "../course.types";
import {
  formatCoursePrice,
  formatDuration,
  getCourseCategoryLabel,
  getCourseLevelLabel
} from "../courseFilters";

type CourseCardProps = {
  course: Course;
};

export function CourseCard({ course }: CourseCardProps) {
  return (
    <article className="course-card">
      <Link className="course-card__media" to={`/courses/${course._id}`} aria-label={course.title}>
        {course.thumbnail_url ? (
          <img src={course.thumbnail_url} alt="" />
        ) : (
          <span>{course.title.charAt(0).toUpperCase()}</span>
        )}
      </Link>
      <div className="course-card__body">
        <div className="metadata-row">
          <span className="status-pill">{getCourseLevelLabel(course.level)}</span>
          <span className="status-pill">{getCourseCategoryLabel(course.category)}</span>
        </div>
        <h2>
          <Link to={`/courses/${course._id}`}>{course.title}</Link>
        </h2>
        <p>{course.description}</p>
        <dl className="compact-meta">
          <div>
            <dt>Instructor</dt>
            <dd>{course.instructor.full_name}</dd>
          </div>
          <div>
            <dt>Price</dt>
            <dd>{formatCoursePrice(course.price)}</dd>
          </div>
          <div>
            <dt>Scope</dt>
            <dd>
              {course.total_lessons} lessons / {formatDuration(course.total_duration_min)}
            </dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
