import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { Link, useParams } from "react-router-dom";
import { ArchiveCourseDialog } from "../features/admin/components/ArchiveCourseDialog";
import type { AdminCourseDetailResult } from "../features/admin/admin.types";
import {
  ARCHIVE_COURSE_ADMIN_MUTATION,
  GET_ADMIN_COURSE_DETAIL_QUERY
} from "../features/admin/admin.graphql";
import type { Course } from "../features/catalog/course.types";
import {
  formatCoursePrice,
  formatDuration,
  getCourseCategoryLabel,
  getCourseLevelLabel,
  getCourseStatusLabel
} from "../features/catalog/courseFilters";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { extractAppError } from "../shared/lib/formErrors";

export function AdminCourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [archiveError, setArchiveError] = useState<string | null>(null);
  const [archiveMessage, setArchiveMessage] = useState<string | null>(null);
  const { data, loading, error, refetch } = useQuery<AdminCourseDetailResult, { id: string }>(
    GET_ADMIN_COURSE_DETAIL_QUERY,
    {
      skip: !courseId,
      variables: {
        id: courseId ?? ""
      }
    }
  );
  const [archiveCourse, archiveState] = useMutation<
    { archiveCourse: Course },
    { id: string; reason: string }
  >(ARCHIVE_COURSE_ADMIN_MUTATION);

  async function submitArchive(reason: string) {
    if (!courseId) {
      return;
    }

    setArchiveError(null);
    setArchiveMessage(null);

    try {
      await archiveCourse({
        variables: {
          id: courseId,
          reason
        }
      });
      setArchiveMessage("Course archived.");
      await refetch();
    } catch (mutationError) {
      setArchiveError(extractAppError(mutationError).message);
    }
  }

  if (loading && !data) {
    return <LoadingState title="Loading course detail" />;
  }

  if (error && !data) {
    const appError = extractAppError(error);

    return (
      <ErrorState
        title="Cannot load course"
        description={appError.message}
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
    );
  }

  const course = data?.getCourseById;
  const stats = data?.getCourseStats;

  if (!course || !stats) {
    return <ErrorState title="Course not found" description="This course does not exist." />;
  }

  return (
    <section className="page-stack">
      <header className="page-heading page-heading--with-action">
        <div>
          <p className="eyebrow">Admin course</p>
          <h1>{course.title}</h1>
          <p className="lede">{course.description}</p>
        </div>
        <Button asChild variant="secondary">
          <Link to="/admin/courses">Back to courses</Link>
        </Button>
      </header>

      <section className="admin-detail-grid">
        <article className="surface-panel">
          <h2>Course profile</h2>
          <dl className="definition-list">
            <div>
              <dt>Status</dt>
              <dd>
                <span className={`status-pill status-pill--${course.status}`}>
                  {getCourseStatusLabel(course.status)}
                </span>
              </dd>
            </div>
            <div>
              <dt>Instructor</dt>
              <dd>
                {course.instructor.full_name}
                <span>{course.instructor.email}</span>
              </dd>
            </div>
            <div>
              <dt>Category</dt>
              <dd>
                {getCourseCategoryLabel(course.category)}
                <span>{getCourseLevelLabel(course.level)}</span>
              </dd>
            </div>
            <div>
              <dt>Price</dt>
              <dd>{formatCoursePrice(course.price)}</dd>
            </div>
            <div>
              <dt>Content</dt>
              <dd>
                {course.total_lessons} lessons
                <span>{formatDuration(course.total_duration_min)}</span>
              </dd>
            </div>
          </dl>
        </article>

        <div className="page-stack">
          <section className="surface-panel">
            <h2>Course stats</h2>
            <dl className="compact-meta compact-meta--inline">
              <div>
                <dt>Enrollments</dt>
                <dd>{stats.enrollment_count}</dd>
              </div>
              <div>
                <dt>Active</dt>
                <dd>{stats.active_count}</dd>
              </div>
              <div>
                <dt>Completed</dt>
                <dd>{stats.completed_count}</dd>
              </div>
              <div>
                <dt>Average progress</dt>
                <dd>{Math.round(stats.average_progress_percent)}%</dd>
              </div>
            </dl>
          </section>
          {course.status === "archived" ? (
            <section className="success-box success-box--muted">
              <strong>Course is archived</strong>
              <span>This course is hidden from catalog and retained for evidence.</span>
            </section>
          ) : (
            <>
              <ArchiveCourseDialog
                isSubmitting={archiveState.loading}
                error={archiveError}
                onArchive={submitArchive}
              />
              {archiveMessage ? <p className="success-box">{archiveMessage}</p> : null}
            </>
          )}
        </div>
      </section>
    </section>
  );
}

