import type { Course } from "../course.types";
import {
  formatCoursePrice,
  formatDuration,
  getCourseCategoryLabel,
  getCourseLevelLabel
} from "../courseFilters";

type CourseHeroProps = {
  course: Course;
};

export function CourseHero({ course }: CourseHeroProps) {
  return (
    <header className="course-hero">
      <div className="course-hero__media">
        {course.thumbnail_url ? (
          <img src={course.thumbnail_url} alt="" />
        ) : (
          <span>{course.title.charAt(0).toUpperCase()}</span>
        )}
      </div>
      <div className="course-hero__content">
        <div className="metadata-row">
          <span className="status-pill">{getCourseLevelLabel(course.level)}</span>
          <span className="status-pill">{getCourseCategoryLabel(course.category)}</span>
          <span className={`status-pill status-pill--${course.status}`}>{course.status}</span>
        </div>
        <h1>{course.title}</h1>
        <p className="lede">{course.description}</p>
        <dl className="compact-meta compact-meta--inline">
          <div>
            <dt>Instructor</dt>
            <dd>{course.instructor.full_name}</dd>
          </div>
          <div>
            <dt>Price</dt>
            <dd>{formatCoursePrice(course.price)}</dd>
          </div>
          <div>
            <dt>Duration</dt>
            <dd>{formatDuration(course.total_duration_min)}</dd>
          </div>
          <div>
            <dt>Learners</dt>
            <dd>{course.enrollment_count}</dd>
          </div>
        </dl>
      </div>
    </header>
  );
}
