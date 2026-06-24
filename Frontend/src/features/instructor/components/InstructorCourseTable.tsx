import { Link } from "react-router-dom";
import type { Course } from "../../catalog/course.types";
import {
  formatCoursePrice,
  formatDuration,
  getCourseStatusLabel
} from "../../catalog/courseFilters";
import { Button } from "../../../shared/components/Button";

type InstructorCourseTableProps = {
  courses: Course[];
};

export function InstructorCourseTable({ courses }: InstructorCourseTableProps) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Course</th>
            <th>Status</th>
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
                <span>{course.category}</span>
              </td>
              <td>
                <span className={`status-pill status-pill--${course.status}`}>
                  {getCourseStatusLabel(course.status)}
                </span>
              </td>
              <td>{formatCoursePrice(course.price)}</td>
              <td>
                {course.total_lessons} lessons · {formatDuration(course.total_duration_min)}
              </td>
              <td>{new Date(course.updated_at).toLocaleDateString("vi-VN")}</td>
              <td>
                <div className="table-actions">
                  <Button asChild variant="secondary">
                    <Link to={`/instructor/courses/${course._id}/edit`}>Edit</Link>
                  </Button>
                  <Button asChild variant="ghost">
                    <Link to={`/instructor/courses/${course._id}/content`}>Content</Link>
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
