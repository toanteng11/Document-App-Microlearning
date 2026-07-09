import { Link } from "react-router-dom";
import { formatCoursePrice, formatDuration } from "../../catalog/courseFilters";
import { Button } from "../../../shared/components/Button";
import type { Enrollment } from "../enrollment.types";
import { formatProgressPercent, getEnrollmentStatusLabel } from "../enrollmentStatus";

type EnrollmentCourseCardProps = {
  enrollment: Enrollment;
};

export function EnrollmentCourseCard({ enrollment }: EnrollmentCourseCardProps) {
  const course = enrollment.course;
  const isCancelled = enrollment.status === "cancelled";
  const actionPath = isCancelled
    ? `/courses/${course._id}`
    : `/learn/enrollments/${enrollment._id}/progress`;

  return (
    <article className="enrollment-card">
      <div className="enrollment-card__media" aria-hidden="true">
        {course.thumbnail_url ? <img src={course.thumbnail_url} alt="" /> : course.title.charAt(0)}
      </div>
      <div className="enrollment-card__body">
        <div className="metadata-row">
          <span className={`status-pill status-pill--${enrollment.status}`}>
            {getEnrollmentStatusLabel(enrollment.status)}
          </span>
          <span className="status-pill">{formatProgressPercent(enrollment.progress_percent)}</span>
        </div>
        <h2>{course.title}</h2>
        <p>{course.description}</p>
        <dl className="compact-meta compact-meta--inline">
          <div>
            <dt>Price</dt>
            <dd>{formatCoursePrice(course.price)}</dd>
          </div>
          <div>
            <dt>Duration</dt>
            <dd>{formatDuration(course.total_duration_min)}</dd>
          </div>
          <div>
            <dt>Lessons</dt>
            <dd>{course.total_lessons}</dd>
          </div>
        </dl>
        <div className="progress-meter" aria-label={`Progress ${Math.round(enrollment.progress_percent)}%`}>
          <span style={{ width: `${Math.min(100, Math.max(0, enrollment.progress_percent))}%` }} />
        </div>
        <div className="action-row">
          <Button asChild>
            <Link to={actionPath}>{isCancelled ? "Re-enroll" : "Open course"}</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
