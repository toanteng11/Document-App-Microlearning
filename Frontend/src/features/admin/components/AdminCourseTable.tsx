import { Link } from "react-router-dom";
import type { Course } from "../../catalog/course.types";
import {
  formatCoursePrice,
  formatDuration,
  getCourseCategoryLabel,
  getCourseLevelLabel,
  getCourseStatusLabel
} from "../../catalog/courseFilters";
import { Button } from "../../../shared/components/Button";

type AdminCourseTableProps = {
  courses: Course[];
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium"
  }).format(new Date(value));
}

export function AdminCourseTable({ courses }: AdminCourseTableProps) {
  if (courses.length === 0) {
    return (
      <section className="empty-state">
        <h2>No courses found</h2>
        <p className="empty-copy">Change filters to inspect another course group.</p>
      </section>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Course</th>
            <th>Status</th>
            <th>Category</th>
            <th>Price</th>
            <th>Content</th>
            <th>Updated</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {courses.map((course) => (
            <tr key={course._id}>
              <td>
                <strong>{course.title}</strong>
                <span>{course.instructor.full_name}</span>
              </td>
              <td>
                <span className={`status-pill status-pill--${course.status}`}>
                  {getCourseStatusLabel(course.status)}
                </span>
              </td>
              <td>
                {getCourseCategoryLabel(course.category)}
                <span>{getCourseLevelLabel(course.level)}</span>
              </td>
              <td>{formatCoursePrice(course.price)}</td>
              <td>
                {course.total_lessons} lessons
                <span>{formatDuration(course.total_duration_min)}</span>
              </td>
              <td>{formatDate(course.updated_at)}</td>
              <td>
                <Button asChild variant="secondary">
                  <Link to={`/admin/courses/${course._id}`}>View</Link>
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

